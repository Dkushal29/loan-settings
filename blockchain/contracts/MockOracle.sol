// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface IPriceOracle {
    function getPrice(address asset) external view returns (uint256);
}

contract MockOracle is IPriceOracle {
    mapping(address => uint256) public prices;
    address public owner;

    constructor() {
        owner = msg.sender;
    }

    modifier onlyOwner() {
        require(msg.sender == owner, "Not owner");
        _;
    }

    function setPrice(address asset, uint256 price) external onlyOwner {
        prices[asset] = price;
    }

    function getPrice(address asset) external view override returns (uint256) {
        require(prices[asset] > 0, "Price not set");
        return prices[asset];
    }
}
