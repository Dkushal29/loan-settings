// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "./CollateralVault.sol";
import "./LiquidityPool.sol";
import "./MockOracle.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

contract LoanManager is Ownable, ReentrancyGuard {
    CollateralVault public vault;
    LiquidityPool public pool;
    IPriceOracle public oracle;

    address public collateralAsset;
    address public borrowAsset;

    uint256 public constant LTV = 60; // 60%
    uint256 public constant LIQUIDATION_THRESHOLD = 80; // 80%
    uint256 public constant BASE_RATE = 2 * 1e16; // 2% Base interest
    uint256 public constant MULTIPLIER = 10 * 1e16; // 10% Multiplier

    struct Loan {
        uint256 principal;
        uint256 lastUpdated;
        uint256 interestAccrued;
    }

    mapping(address => Loan) public loans;

    event LoanCreated(address indexed user, uint256 amount);
    event RepaymentMade(address indexed user, uint256 amount);
    event InterestAccrued(address indexed user, uint256 amount);

    constructor(
        address _vault,
        address _pool,
        address _oracle,
        address _collateralAsset,
        address _borrowAsset,
        address initialOwner
    ) Ownable(initialOwner) {
        vault = CollateralVault(_vault);
        pool = LiquidityPool(_pool);
        oracle = IPriceOracle(_oracle);
        collateralAsset = _collateralAsset;
        borrowAsset = _borrowAsset;
    }

    function calculateAccruedInterest(address user) public view returns (uint256) {
        Loan storage loan = loans[user];
        if (loan.principal == 0) return 0;

        uint256 timeElapsed = block.timestamp - loan.lastUpdated;
        uint256 utilization = pool.getUtilizationRate();
        uint256 currentRate = BASE_RATE + (utilization * MULTIPLIER / 1e18);
        
        // Simple interest for this period: (Principal * Rate * Time) / SecondsPerYear
        uint256 freshInterest = (loan.principal * currentRate * timeElapsed) / (31536000 * 1e18);
        return loan.interestAccrued + freshInterest;
    }

    function getTotalDebt(address user) public view returns (uint256) {
        return loans[user].principal + calculateAccruedInterest(user);
    }

    function getHealthFactor(address user) public view returns (uint256) {
        uint256 collateralBalance = vault.getCollateralBalance(user, collateralAsset);
        if (collateralBalance == 0) return 0;

        uint256 collateralValue = (collateralBalance * oracle.getPrice(collateralAsset)) / 1e18;
        uint256 debtValue = (getTotalDebt(user) * oracle.getPrice(borrowAsset)) / 1e18;

        if (debtValue == 0) return 100 * 1e18; // Very healthy

        // Health Factor = (Collateral Value * Threshold) / Debt Value
        return (collateralValue * LIQUIDATION_THRESHOLD * 1e18) / (debtValue * 100);
    }

    function borrow(uint256 amount) external nonReentrant {
        // First accrue interest
        uint256 currentInterest = calculateAccruedInterest(msg.sender);
        loans[msg.sender].interestAccrued = currentInterest;
        loans[msg.sender].lastUpdated = block.timestamp;

        uint256 totalDebt = loans[msg.sender].principal + currentInterest + amount;
        uint256 collateralBalance = vault.getCollateralBalance(msg.sender, collateralAsset);
        uint256 collateralValue = (collateralBalance * oracle.getPrice(collateralAsset)) / 1e18;
        uint256 borrowValue = (totalDebt * oracle.getPrice(borrowAsset)) / 1e18;

        require(borrowValue <= (collateralValue * LTV) / 100, "Insufficient collateral for LTV");

        loans[msg.sender].principal += amount;
        pool.lend(msg.sender, amount);

        emit LoanCreated(msg.sender, amount);
    }

    function repay(uint256 amount) external nonReentrant {
        uint256 currentInterest = calculateAccruedInterest(msg.sender);
        loans[msg.sender].interestAccrued = currentInterest;
        loans[msg.sender].lastUpdated = block.timestamp;

        uint256 totalDebt = loans[msg.sender].principal + currentInterest;
        require(amount <= totalDebt, "Repaying more than debt");

        // Repay interest first, then principal
        if (amount <= loans[msg.sender].interestAccrued) {
            loans[msg.sender].interestAccrued -= amount;
        } else {
            uint256 remaining = amount - loans[msg.sender].interestAccrued;
            loans[msg.sender].interestAccrued = 0;
            loans[msg.sender].principal -= remaining;
        }

        require(IERC20(borrowAsset).transferFrom(msg.sender, address(pool), amount), "Transfer failed");
        pool.receiveRepayment(amount);

        emit RepaymentMade(msg.sender, amount);
    }

    address public liquidationEngine;

    function setLiquidationEngine(address _engine) external onlyOwner {
        liquidationEngine = _engine;
    }

    function settleLiquidation(address user) external {
        require(msg.sender == liquidationEngine, "Only liquidation engine");
        loans[user].principal = 0;
        loans[user].interestAccrued = 0;
        loans[user].lastUpdated = block.timestamp;
    }

    function seizeCollateral(address user, address asset, uint256 amount, address liquidator) external {
        require(msg.sender == liquidationEngine, "Only liquidation engine");
        vault.seize(user, asset, amount, liquidator);
    }
}
