// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@chainlink/contracts/src/v0.8/shared/interfaces/AggregatorV3Interface.sol";

contract PriceOracle {
    AggregatorV3Interface public btcFeed;
    AggregatorV3Interface public ethFeed;
    AggregatorV3Interface public usdcFeed;

    constructor() {
        btcFeed = AggregatorV3Interface(0x3dF17dbaa3BA861D03772b501ADB343B4326C676);
        ethFeed = AggregatorV3Interface(0x604CF5063eC760A78d1C089AA55dFf29B90937f9);
        usdcFeed = AggregatorV3Interface(0xA4a08Eb26f85A53d40E3f908B406b2a69B1A2441);
    }

    function getBTCPrice() external view returns (int256, uint256) {
        (, int256 price, , uint256 timestamp, ) = btcFeed.latestRoundData();
        return (price, timestamp);
    }

    function getETHPrice() external view returns (int256, uint256) {
        (, int256 price, , uint256 timestamp, ) = ethFeed.latestRoundData();
        return (price, timestamp);
    }

    function getUSDCPrice() external view returns (int256, uint256) {
        (, int256 price, , uint256 timestamp, ) = usdcFeed.latestRoundData();
        return (price, timestamp);
    }

    function getDecimals(string calldata asset) external view returns (uint8) {
        if (keccak256(bytes(asset)) == keccak256(bytes("BTC"))) {
            return btcFeed.decimals();
        } else if (keccak256(bytes(asset)) == keccak256(bytes("ETH"))) {
            return ethFeed.decimals();
        } else {
            return usdcFeed.decimals();
        }
    }
}
