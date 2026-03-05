import { expect } from "chai";
import type { AgeCheckLvl1 } from "@zkit";
import { CounterLvl1, AgeCheckLvl1Groth16Verifier } from "../typechain-types";
import hre from "hardhat";

describe("AgeCheckLvl1", function () {
  let circuit: AgeCheckLvl1;
  let counter: CounterLvl1;
  let verifier: AgeCheckLvl1Groth16Verifier;

  before(async function () {
    circuit = await hre.zkit.getCircuit("AgeCheckLvl1");

    // Deploy Verifier
    const VerifierFactory = await hre.ethers.getContractFactory("AgeCheckLvl1Groth16Verifier");
    const [deployer] = await hre.ethers.getSigners();
    VerifierFactory.connect(deployer);
    verifier = await VerifierFactory.deploy();
    await verifier.waitForDeployment();

    // Deploy Counter
    const CounterFactory = await hre.ethers.getContractFactory("CounterLvl1");
    counter = await CounterFactory.deploy(await verifier.getAddress());
    await counter.waitForDeployment();
  });

  it("should verify valid proof for age 25 >= 18", async function () {
    await expect(circuit)
      .with.witnessInputs({ age: "25", minAge: "18" })
      .to.passConstraints();
  });

  it("should verify valid proof for age 18 >= 18", async function () {
    await expect(circuit)
      .with.witnessInputs({ age: "18", minAge: "18" })
      .to.passConstraints();
  });

  it("should fail to verify proof for age 10 < 18", async function () {
    await expect(circuit.calculateWitness({ age: "10", minAge: "18" }))
      .to.be.rejectedWith("Assert Failed");
  });

  describe("CounterLvl1 Integration", function () {
    it("should increase count with valid proof (age 25 >= 18)", async function () {
      const proof = await circuit.generateProof({ age: "25", minAge: "18" });
      const calldata = await circuit.generateCalldata(proof);

      await expect(counter.increase(
        calldata.proofPoints.a as [bigint, bigint],
        calldata.proofPoints.b as [[bigint, bigint], [bigint, bigint]],
        calldata.proofPoints.c as [bigint, bigint],
        calldata.publicSignals as [bigint]
      )).to.not.be.reverted;

      expect(await counter.count()).to.equal(1);
    });

    it("should decrease count with valid proof (age 19 >= 18)", async function () {
      const proof = await circuit.generateProof({ age: "19", minAge: "18" });
      const calldata = await circuit.generateCalldata(proof);

      await expect(counter.decrease(
        calldata.proofPoints.a as [bigint, bigint],
        calldata.proofPoints.b as [[bigint, bigint], [bigint, bigint]],
        calldata.proofPoints.c as [bigint, bigint],
        calldata.publicSignals as [bigint]
      )).to.not.be.reverted;

      expect(await counter.count()).to.equal(0);
    });

    it("should fail to increase with invalid proof (incorrect public input)", async function () {
      // Scenario: Generate proof for minAge=10 (valid proof itself), but submit to contract requiring minAge=18.
      const proof = await circuit.generateProof({ age: "12", minAge: "10" }); // 12 >= 10 is valid
      const calldata = await circuit.generateCalldata(proof);

      // calldata.publicSignals will be ["10"]
      await expect(counter.increase(
        calldata.proofPoints.a as [bigint, bigint],
        calldata.proofPoints.b as [[bigint, bigint], [bigint, bigint]],
        calldata.proofPoints.c as [bigint, bigint],
        calldata.publicSignals as [bigint]
      )).to.be.revertedWith("Public input must be 18");
    });

    it("should fail to increase with incorrect witness (invalid proof)", async function () {
      // Scenario: Tamper with proof to make it invalid for the given inputs
      const proof = await circuit.generateProof({ age: "25", minAge: "18" });
      const calldata = await circuit.generateCalldata(proof);

      // Tamper with point A
      const tamperedPointA = [...(calldata.proofPoints.a as [bigint, bigint])];
      tamperedPointA[0] = BigInt("123456789"); // Change X coordinate

      await expect(counter.increase(
        tamperedPointA as [bigint, bigint],
        calldata.proofPoints.b as [[bigint, bigint], [bigint, bigint]],
        calldata.proofPoints.c as [bigint, bigint],
        calldata.publicSignals as [bigint]
      )).to.be.revertedWith("Invalid Proof");
    });

    it("should allow double-spending: same proof can be reused multiple times", async function () {
      // This test demonstrates the vulnerability: without nullifiers, 
      // the same proof can be used multiple times (double-spending attack)
      
      // Generate proof once
      const proof = await circuit.generateProof({ age: "25", minAge: "18" });
      const calldata = await circuit.generateCalldata(proof);

      // First use - should succeed
      await expect(counter.increase(
        calldata.proofPoints.a as [bigint, bigint],
        calldata.proofPoints.b as [[bigint, bigint], [bigint, bigint]],
        calldata.proofPoints.c as [bigint, bigint],
        calldata.publicSignals as [bigint]
      )).to.not.be.reverted;
      expect(await counter.count()).to.equal(1);

      // Second use with SAME proof - should also succeed (vulnerability!)
      await expect(counter.increase(
        calldata.proofPoints.a as [bigint, bigint],
        calldata.proofPoints.b as [[bigint, bigint], [bigint, bigint]],
        calldata.proofPoints.c as [bigint, bigint],
        calldata.publicSignals as [bigint]
      )).to.not.be.reverted;
      expect(await counter.count()).to.equal(2);

      // Third use with SAME proof - should also succeed (vulnerability!)
      await expect(counter.increase(
        calldata.proofPoints.a as [bigint, bigint],
        calldata.proofPoints.b as [[bigint, bigint], [bigint, bigint]],
        calldata.proofPoints.c as [bigint, bigint],
        calldata.publicSignals as [bigint]
      )).to.not.be.reverted;
      expect(await counter.count()).to.equal(3);

      // This proves that without nullifiers, the same proof can be reused indefinitely
    });
  });
});
