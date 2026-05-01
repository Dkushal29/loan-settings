// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "./LoanManager.sol";
import "./CollateralVault.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

contract LiquidationEngine {
    LoanManager public loanManager;
    CollateralVault public vault;
    
    uint256 public constant LIQUIDATION_BONUS = 10; // 10% bonus for liquidators

    event Liquidated(address indexed user, address indexed liquidator, uint256 debtRepaid, uint256 collateralSeized);

    constructor(address _loanManager, address _vault) {
        loanManager = LoanManager(_loanManager);
        vault = CollateralVault(_vault);
    }

    function liquidate(address user) external {
        uint256 healthFactor = loanManager.getHealthFactor(user);
        require(healthFactor < 1e18, "Loan is safe");

        uint256 totalDebt = loanManager.getTotalDebt(user);
        address borrowAsset = loanManager.borrowAsset();
        address collateralAsset = loanManager.collateralAsset();
        IPriceOracle oracle = loanManager.oracle();

        // For simplicity, we liquidate the entire loan
        uint256 debtValue = (totalDebt * oracle.getPrice(borrowAsset)) / 1e18;
        uint256 collateralValueToSeize = (debtValue * (100 + LIQUIDATION_BONUS)) / 100;
        uint256 collateralAmountToSeize = (collateralValueToSeize * 1e18) / oracle.getPrice(collateralAsset);

        // Check if vault has enough collateral (unlikely to be less if HF < 1 unless price dropped MASSIVELY)
        uint256 userCollateral = vault.getCollateralBalance(user, collateralAsset);
        if (collateralAmountToSeize > userCollateral) {
            collateralAmountToSeize = userCollateral;
        }

        // 1. Liquidator pays the debt (repay debt directly to pool)
        // Note: liquidator needs to approve LoanManager or provide funds
        // For simplicity here, liquidator pays the pool directly.
        require(IERC20(borrowAsset).transferFrom(msg.sender, address(loanManager.pool()), totalDebt), "Debt repayment failed");
        
        // 2. Liquidator gets the collateral via LoanManager
        loanManager.seizeCollateral(user, collateralAsset, collateralAmountToSeize, msg.sender);

        // 3. Clear the loan state
        loanManager.settleLiquidation(user);

        emit Liquidated(user, msg.sender, totalDebt, collateralAmountToSeize);
    }
}
