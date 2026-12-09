
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.31;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";

contract TokenVesting {
    using SafeERC20 for IERC20;

    uint256 public constant INTERVAL = 90 days;
    uint256 private constant DAYS_PER_MONTH = 30 days;

    IERC20 public immutable token;
    address public immutable beneficiary;

    uint256 public immutable cliff;
    uint256 public immutable start;
    uint256 public immutable duration;
    uint256 public immutable totalAmount;

    uint256 public released;

    event TokensReleased(address indexed beneficiary, uint256 amount);

    constructor(
        IERC20 _token,
        address _beneficiary,
        uint256 _start,
        uint256 _cliffDurationInMonths,
        uint256 _totalVestingDurationInMonths,
        uint256 _amount
    ) {
        require(address(_token) != address(0), "Invalid token address");
        require(_beneficiary != address(0), "Invalid beneficiary");
        require(
            _cliffDurationInMonths <= _totalVestingDurationInMonths,
            "Cliff exceeds vesting duration"
        );
        require(
            _totalVestingDurationInMonths > 0,
            "Duration must be positive"
        );
        require(_amount > 0, "Amount must be greater than zero");

        token = _token;
        beneficiary = _beneficiary;

        start = _start;
        duration = _totalVestingDurationInMonths * DAYS_PER_MONTH;

        cliff = _start + (_cliffDurationInMonths * DAYS_PER_MONTH);

        totalAmount = _amount;
    }

    function release() public {
        require(block.timestamp >= cliff, "Cliff not reached");

        uint256 unreleased = releasableAmount();

        require(unreleased > 0, "No tokens due for release");

        released += unreleased;

        token.safeTransfer(beneficiary, unreleased);

        emit TokensReleased(beneficiary, unreleased);
    }

    function releasableAmount() public view returns (uint256) {
        return vestedAmount() - released;
    }

    function vestedAmount() public view returns (uint256) {
        if (block.timestamp < cliff) {
            return 0;
        }

        if (block.timestamp >= start + duration) {
            return totalAmount;
        }

        uint256 timeFromStart = block.timestamp - start;

        uint256 totalIntervals =
            (duration + INTERVAL - 1) / INTERVAL;

        uint256 elapsedIntervals = timeFromStart / INTERVAL;

        return (totalAmount * elapsedIntervals) / totalIntervals;
    }
}
