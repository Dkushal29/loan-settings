// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract LiquidityPool is Ownable {
    IERC20 public borrowToken;
    uint256 public totalLiquidity;
    uint256 public totalBorrowed;

    mapping(address => uint256) public lenderBalances;

    event Deposit(address indexed lender, uint256 amount);
    event Withdraw(address indexed lender, uint256 amount);
    event FundsBorrowed(uint256 amount);
    event FundsRepaid(uint256 amount);

    constructor(address _borrowToken, address initialOwner) Ownable(initialOwner) {
        borrowToken = IERC20(_borrowToken);
    }

    function deposit(uint256 amount) external {
        require(borrowToken.transferFrom(msg.sender, address(this), amount), "Transfer failed");
        lenderBalances[msg.sender] += amount;
        totalLiquidity += amount;
        emit Deposit(msg.sender, amount);
    }

    function withdraw(uint256 amount) external {
        require(lenderBalances[msg.sender] >= amount, "Insufficient balance");
        require(totalLiquidity - totalBorrowed >= amount, "Not enough liquidity");
        lenderBalances[msg.sender] -= amount;
        totalLiquidity -= amount;
        require(borrowToken.transfer(msg.sender, amount), "Transfer failed");
        emit Withdraw(msg.sender, amount);
    }

    function lend(address to, uint256 amount) external onlyOwner {
        require(totalLiquidity - totalBorrowed >= amount, "Insufficient liquidity");
        totalBorrowed += amount;
        require(borrowToken.transfer(to, amount), "Transfer failed");
        emit FundsBorrowed(amount);
    }

    function receiveRepayment(uint256 amount) external onlyOwner {
        require(borrowToken.transferFrom(msg.sender, address(this), amount), "Transfer failed");
        totalBorrowed -= amount;
        emit FundsRepaid(amount);
    }

    function getUtilizationRate() public view returns (uint256) {
        if (totalLiquidity == 0) return 0;
        return (totalBorrowed * 1e18) / totalLiquidity;
    }
}
