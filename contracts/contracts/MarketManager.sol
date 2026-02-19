// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "./PriceOracle.sol";

contract MarketManager {
    PriceOracle public oracle;

    enum Asset { BTC, ETH, USDC }
    enum Outcome { UP, DOWN, UNRESOLVED }

    struct Market {
        uint256 id;
        Asset asset;
        int256 startPrice;
        uint256 startTime;
        uint256 endTime;
        uint256 upPool;
        uint256 downPool;
        Outcome outcome;
        bool settled;
    }

    struct Bet {
        uint256 marketId;
        address bettor;
        Outcome prediction;
        uint256 amount;
        bool claimed;
    }

    uint256 public marketCounter;
    uint256 public betCounter;

    mapping(uint256 => Market) public markets;
    mapping(uint256 => Bet) public bets;
    mapping(address => uint256[]) public userBets;
    mapping(uint256 => uint256[]) public marketBets;

    event MarketCreated(
        uint256 indexed marketId,
        Asset asset,
        int256 startPrice,
        uint256 startTime,
        uint256 endTime
    );

    event BetPlaced(
        uint256 indexed betId,
        uint256 indexed marketId,
        address indexed bettor,
        Outcome prediction,
        uint256 amount
    );

    event MarketSettled(
        uint256 indexed marketId,
        Outcome outcome,
        int256 finalPrice
    );

    event WinningsClaimed(
        uint256 indexed betId,
        address indexed bettor,
        uint256 amount
    );

    constructor(address _oracle) {
        oracle = PriceOracle(_oracle);
    }

    function createMarket(Asset _asset, uint256 _duration) external returns (uint256) {
        int256 startPrice;
        
        if (_asset == Asset.BTC) {
            (startPrice, ) = oracle.getBTCPrice();
        } else if (_asset == Asset.ETH) {
            (startPrice, ) = oracle.getETHPrice();
        } else {
            (startPrice, ) = oracle.getUSDCPrice();
        }

        uint256 marketId = marketCounter++;
        
        markets[marketId] = Market({
            id: marketId,
            asset: _asset,
            startPrice: startPrice,
            startTime: block.timestamp,
            endTime: block.timestamp + _duration,
            upPool: 0,
            downPool: 0,
            outcome: Outcome.UNRESOLVED,
            settled: false
        });

        emit MarketCreated(marketId, _asset, startPrice, block.timestamp, block.timestamp + _duration);
        
        return marketId;
    }

    function placeBet(uint256 _marketId, Outcome _prediction) external payable {
        require(msg.value > 0, "Bet amount must be greater than 0");
        require(_prediction == Outcome.UP || _prediction == Outcome.DOWN, "Invalid prediction");
        
        Market storage market = markets[_marketId];
        require(block.timestamp < market.endTime, "Market has ended");
        require(!market.settled, "Market already settled");

        if (_prediction == Outcome.UP) {
            market.upPool += msg.value;
        } else {
            market.downPool += msg.value;
        }

        uint256 betId = betCounter++;
        
        bets[betId] = Bet({
            marketId: _marketId,
            bettor: msg.sender,
            prediction: _prediction,
            amount: msg.value,
            claimed: false
        });

        userBets[msg.sender].push(betId);
        marketBets[_marketId].push(betId);

        emit BetPlaced(betId, _marketId, msg.sender, _prediction, msg.value);
    }

    function settleMarket(uint256 _marketId) external {
        Market storage market = markets[_marketId];
        require(block.timestamp >= market.endTime, "Market has not ended");
        require(!market.settled, "Market already settled");

        int256 finalPrice;
        
        if (market.asset == Asset.BTC) {
            (finalPrice, ) = oracle.getBTCPrice();
        } else if (market.asset == Asset.ETH) {
            (finalPrice, ) = oracle.getETHPrice();
        } else {
            (finalPrice, ) = oracle.getUSDCPrice();
        }

        if (finalPrice > market.startPrice) {
            market.outcome = Outcome.UP;
        } else if (finalPrice < market.startPrice) {
            market.outcome = Outcome.DOWN;
        } else {
            market.outcome = Outcome.UNRESOLVED;
        }

        market.settled = true;

        emit MarketSettled(_marketId, market.outcome, finalPrice);
    }

    function claimWinnings(uint256 _betId) external {
        Bet storage bet = bets[_betId];
        require(bet.bettor == msg.sender, "Not your bet");
        require(!bet.claimed, "Already claimed");

        Market storage market = markets[bet.marketId];
        require(market.settled, "Market not settled");

        if (market.outcome == Outcome.UNRESOLVED) {
            bet.claimed = true;
            payable(msg.sender).transfer(bet.amount);
            emit WinningsClaimed(_betId, msg.sender, bet.amount);
            return;
        }

        require(bet.prediction == market.outcome, "Not a winning bet");

        uint256 totalPool = market.upPool + market.downPool;
        uint256 winningPool = (market.outcome == Outcome.UP) ? market.upPool : market.downPool;
        
        uint256 payout = (bet.amount * totalPool) / winningPool;
        
        bet.claimed = true;
        payable(msg.sender).transfer(payout);

        emit WinningsClaimed(_betId, msg.sender, payout);
    }

    function getMarket(uint256 _marketId) external view returns (Market memory) {
        return markets[_marketId];
    }

    function getUserBets(address _user) external view returns (uint256[] memory) {
        return userBets[_user];
    }

    function getMarketBets(uint256 _marketId) external view returns (uint256[] memory) {
        return marketBets[_marketId];
    }
}
