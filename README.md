# Sample Hardhat Project

This project demonstrates a basic Hardhat use case. It comes with a sample contract, a test for that contract, and a Hardhat Ignition module that deploys that contract.

Try running some of the following tasks:

```shell
npx hardhat help
npx hardhat test
REPORT_GAS=true npx hardhat test
npx hardhat node
npx hardhat ignition deploy ./ignition/modules/Lock.ts
```

## ZKit Development Flow

This repository ships with a toy zero-knowledge circuit wired up through `@solarity/hardhat-zkit`. Use the checklist below either to follow the pre-built example end to end or to branch off and build your own.

### 1. Basic example (Multiplier circuit)

1. **Circuit + artifacts**
   ```bash
   npx hardhat zkit make
   ```
2. **Tests**
   ```bash
   npx hardhat test test/multiplier.zkit.test.ts
   ```
3. **Verifier generation**
   ```bash
   npx hardhat zkit verifiers
   ```
   -> Produces `contracts/verifiers/MultiplierGroth16Verifier.sol`.
4. **Full compile**
   ```bash
   npx hardhat compile
   ```
5. **Deploy to local Hardhat node**
   ```bash
   npx hardhat node                         # terminal A
   npx hardhat run scripts/deployMultiplierVerifier.ts --network localhost   # terminal B
   ```
6. **Generate and verify a Groth16 proof via script**
   ```bash
   export VERIFIER_ADDRESS=0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512
   npx hardhat run scripts/proveAndVerify.ts --network localhost
   ```
   Expect to see `Verifier returned: true`.

### 2. Level 1 Basic example (AgeCheckLvl1 circuit with Counter)

This example demonstrates a zero-knowledge proof system for age verification with a counter contract.

1. **Circuit + artifacts**
   ```bash
   npx hardhat zkit make
   npx hardhat zkit verifiers
   npx hardhat compile
   ```
2. **Tests**
   ```bash
   npx hardhat test test/lvl1_basic.test.ts
   ```
3. **Deploy to local Hardhat node**
   ```bash
   npx hardhat node                         # terminal A
   npx hardhat run scripts/deployCounterLvl1.ts --network localhost   # terminal B
   ```
   This will deploy both the verifier and counter contracts. Save the counter address from the output.
4. **Interact with the counter using ZK proofs**
   
   **Count Down and Up**
   ```bash
   export COUNTER_ADDRESS=0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512
   export AGE=20
   export MIN_AGE=18
   npx hardhat run scripts/countUp.ts --network localhost
   npx hardhat run scripts/countDown.ts --network localhost
   ```
   
   Both scripts will:
   - Generate a zero-knowledge proof that age >= MIN_AGE
   - Call the respective `increase()` or `decrease()` function on the counter
   - Display the current count before and after the operation

### 3. Customize or extend the example

1. **Modify Circom code**  
   - Edit `circuits/multiplier.circom` or add a new circuit file under `circuits/`.
2. **Rebuild artifacts**  
   ```bash
   npx hardhat zkit make
   ```
3. **Refresh types/tests**  
   - Update generated-scaffold imports (e.g., `@zkit`) and write new tests in `test/*.zkit.test.ts`.  
   - Run `npx hardhat test`.
4. **Regenerate verifiers (if proving system or circuit changed)**  
   ```bash
   npx hardhat zkit verifiers
   ```
5. **Recompile + redeploy**
   ```bash
   npx hardhat compile
   npx hardhat run scripts/deploy<YourVerifier>.ts --network localhost
   ```
6. **Interact with proofs**  
   - Build a script like `scripts/proveAndVerify.ts` that calls `zkit.getCircuit`, `generateProof`, and `generateCalldata`.  
   - Use the verifier address exported from deployment to run on-chain checks.
