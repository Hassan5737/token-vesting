
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.31;

import {Test} from "forge-std/Test.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {TokenVesting} from "../src/TokenVesting.sol";

contract MockToken is ERC20 {
    constructor() ERC20("Mock Token", "MTK") {}

    function mint(address to, uint256 amount) external {
        _mint(to, amount);
    }
}

contract TokenVestingTest is Test {
    MockToken token;
    TokenVesting vesting;

    address beneficiary = makeAddr("beneficiary");
    address caller = makeAddr("caller");

    uint256 constant START = 1_700_000_000;
    uint256 constant CLIFF_DURATION = 30 days;
    uint256 constant VESTING_DURATION = 180 days;
    uint256 constant INTERVAL = 90 days;
    uint256 constant TOTAL_AMOUNT = 1_000 ether;

    function setUp() public {
        token = new MockToken();

        vesting = new TokenVesting(
            IERC20(address(token)),
            beneficiary,
            START,
            1,
            6,
            TOTAL_AMOUNT
        );

        // Fund the vesting contract with the allocated tokens.
        token.mint(address(vesting), TOTAL_AMOUNT);
    }

    // ------------------------------------------------------------
    // Constructor Tests
    // ------------------------------------------------------------

    function test_ConstructorSetsCorrectValues() public view {
        assertEq(address(vesting.token()), address(token));
        assertEq(vesting.beneficiary(), beneficiary);
        assertEq(vesting.start(), START);
        assertEq(vesting.cliff(), START + CLIFF_DURATION);
        assertEq(vesting.duration(), VESTING_DURATION);
        assertEq(vesting.INTERVAL(), INTERVAL);
        assertEq(vesting.totalAmount(), TOTAL_AMOUNT);
        assertEq(vesting.released(), 0);
    }

    function test_RevertWhenCliffExceedsVestingDuration() public {
        vm.expectRevert(bytes("Cliff exceeds vesting duration"));

        new TokenVesting(
            IERC20(address(token)),
            beneficiary,
            START,
            7,
            6,
            TOTAL_AMOUNT
        );
    }

    function test_RevertWhenVestingDurationIsZero() public {
        vm.expectRevert(bytes("Duration must be positive"));

        new TokenVesting(
            IERC20(address(token)),
            beneficiary,
            START,
            0,
            0,
            TOTAL_AMOUNT
        );
    }

    function test_RevertWhenAmountIsZero() public {
        vm.expectRevert(bytes("Amount must be greater than zero"));

        new TokenVesting(
            IERC20(address(token)),
            beneficiary,
            START,
            1,
            6,
            0
        );
    }

    // ------------------------------------------------------------
    // Cliff Tests
    // ------------------------------------------------------------

    function test_VestedAmountIsZeroBeforeCliff() public {
        vm.warp(START + CLIFF_DURATION - 1);

        assertEq(vesting.vestedAmount(), 0);
    }

    function test_VestedAmountIsZeroAtCliff() public {
        vm.warp(START + CLIFF_DURATION);

        assertEq(vesting.vestedAmount(), 0);
    }

    function test_RevertWhenReleaseIsCalledBeforeCliff() public {
        vm.warp(START + CLIFF_DURATION - 1);

        vm.expectRevert(bytes("Cliff not reached"));
        vesting.release();
    }

    // ------------------------------------------------------------
    // Vesting Calculation Tests
    // ------------------------------------------------------------

    function test_VestedAmountIsZeroBeforeFirstInterval() public {
        vm.warp(START + INTERVAL - 1);

        assertEq(vesting.vestedAmount(), 0);
    }

    function test_VestedAmountIs50PercentAfterFirstInterval() public {
        vm.warp(START + INTERVAL);

        assertEq(vesting.vestedAmount(), TOTAL_AMOUNT / 2);
    }

    function test_VestedAmountRemains50PercentBetweenIntervals() public {
        vm.warp(START + 135 days);

        assertEq(vesting.vestedAmount(), TOTAL_AMOUNT / 2);
    }

    function test_VestedAmountIs100PercentAtEndOfVesting() public {
        vm.warp(START + VESTING_DURATION);

        assertEq(vesting.vestedAmount(), TOTAL_AMOUNT);
    }

    function test_VestedAmountIs100PercentAfterVestingEnds() public {
        vm.warp(START + VESTING_DURATION + 30 days);

        assertEq(vesting.vestedAmount(), TOTAL_AMOUNT);
    }

    // ------------------------------------------------------------
    // Releasable Amount Tests
    // ------------------------------------------------------------

    function test_ReleasableAmountIsZeroBeforeFirstInterval() public {
        vm.warp(START + 60 days);

        assertEq(vesting.releasableAmount(), 0);
    }

    function test_ReleasableAmountIs50PercentAfterFirstInterval() public {
        vm.warp(START + INTERVAL);

        assertEq(vesting.releasableAmount(), TOTAL_AMOUNT / 2);
    }

    function test_ReleasableAmountDecreasesAfterRelease() public {
        vm.warp(START + INTERVAL);

        vesting.release();

        assertEq(vesting.releasableAmount(), 0);
    }

    // ------------------------------------------------------------
    // Release Tests
    // ------------------------------------------------------------

    function test_ReleaseTransfersVestedTokensToBeneficiary() public {
        vm.warp(START + INTERVAL);

        uint256 expectedAmount = TOTAL_AMOUNT / 2;

        vm.prank(caller);
        vesting.release();

        assertEq(token.balanceOf(beneficiary), expectedAmount);
        assertEq(
            token.balanceOf(address(vesting)),
            TOTAL_AMOUNT - expectedAmount
        );
        assertEq(vesting.released(), expectedAmount);
    }

    function test_ReleaseTransfersRemainingTokensAtEnd() public {
        vm.warp(START + INTERVAL);
        vesting.release();

        vm.warp(START + VESTING_DURATION);
        vesting.release();

        assertEq(token.balanceOf(beneficiary), TOTAL_AMOUNT);
        assertEq(token.balanceOf(address(vesting)), 0);
        assertEq(vesting.released(), TOTAL_AMOUNT);
    }

    function test_RevertWhenNoTokensAreDueForRelease() public {
        vm.warp(START + CLIFF_DURATION);

        vm.expectRevert(bytes("No tokens due for release"));
        vesting.release();
    }

    function test_RevertWhenAllTokensHaveBeenReleased() public {
        vm.warp(START + VESTING_DURATION);
        vesting.release();

        vm.expectRevert(bytes("No tokens due for release"));
        vesting.release();
    }

    function test_ReleaseCanBeCalledByAnyone() public {
        vm.warp(START + INTERVAL);

        vm.prank(caller);
        vesting.release();

        assertEq(token.balanceOf(beneficiary), TOTAL_AMOUNT / 2);
    }
}
