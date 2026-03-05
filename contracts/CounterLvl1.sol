// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "./verifiers/AgeCheckLvl1Groth16Verifier.sol";

contract CounterLvl1 {
    uint256 public count;
    AgeCheckLvl1Groth16Verifier public verifier;
    uint256 public constant REQUIRED_MIN_AGE = 20;

    constructor(address _verifier) {
        verifier = AgeCheckLvl1Groth16Verifier(_verifier);
    }

    function increase(
        uint256[2] calldata pointA,
        uint256[2][2] calldata pointB,
        uint256[2] calldata pointC,
        uint256[1] calldata publicSignals
    ) external {
        require(publicSignals[0] == REQUIRED_MIN_AGE, "Public input must be 18");
        require(verifier.verifyProof(pointA, pointB, pointC, publicSignals), "Invalid Proof");
        count++;
    }

    function decrease(
        uint256[2] calldata pointA,
        uint256[2][2] calldata pointB,
        uint256[2] calldata pointC,
        uint256[1] calldata publicSignals
    ) external {
        require(publicSignals[0] == REQUIRED_MIN_AGE, "Public input must be 18");
        require(verifier.verifyProof(pointA, pointB, pointC, publicSignals), "Invalid Proof");
        count--;
    }
}

