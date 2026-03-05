pragma circom 2.0.0;

include "../node_modules/circomlib/circuits/comparators.circom";

template AgeCheckLvl1() {
    // Private input: the user's age
    signal input age;
    // Public input: the minimum age required
    signal input minAge;
    
    // Output: 1 if age >= minAge, 0 otherwise 
    // (though the constraint below enforces it to be true for a valid proof)
    // In this design, we want to PROVE the age is valid, so we enforce the constraint.
    
    component ge = GreaterEqThan(8); // 8 bits is enough for age (0-255)
    ge.in[0] <== age;
    ge.in[1] <== minAge;
    
    // Enforce that age >= minAge
    ge.out === 1;
}

component main {public [minAge]} = AgeCheckLvl1();

