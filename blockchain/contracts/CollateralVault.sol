// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract CollateralVault is Ownable {
    mapping(address => mapping(address => uint256)) public collateralBalances; // user => asset => amount

    event CollateralLocked(address indexed user, address indexed asset, uint256 amount);
    event CollateralReleased(address indexed user, address indexed asset, uint256 amount);
    event CollateralSeized(address indexed user, address indexed asset, uint256 amount, address indexed liquidator);

    constructor(address initialOwner) Ownable(initialOwner) {}

    function lock(address user, address asset, uint256 amount) external onlyOwner {
        require(IERC20(asset).transferFrom(user, address(this), amount), "Transfer failed");
        collateralBalances[user][asset] += amount;
        emit CollateralLocked(user, asset, amount);
    }

    function release(address user, address asset, uint256 amount) external onlyOwner {
        require(collateralBalances[user][asset] >= amount, "Insufficient collateral");
        collateralBalances[user][asset] -= amount;
        require(IERC20(asset).transfer(user, amount), "Transfer failed");
        emit CollateralReleased(user, asset, amount);
    }

    function seize(address user, address asset, uint256 amount, address liquidator) external onlyOwner {
        require(collateralBalances[user][asset] >= amount, "Insufficient collateral");
        collateralBalances[user][asset] -= amount;
        require(IERC20(asset).transfer(liquidator, amount), "Transfer failed");
        emit CollateralSeized(user, asset, amount, liquidator);
    }

    function getCollateralBalance(address user, address asset) external view returns (uint256) {
        return collateralBalances[user][asset];
    }
}
