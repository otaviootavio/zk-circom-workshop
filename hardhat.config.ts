import { HardhatUserConfig } from "hardhat/config";
import "@solarity/hardhat-zkit";
import "@solarity/chai-zkit";
import "@nomicfoundation/hardhat-toolbox";

const config: HardhatUserConfig = {
  solidity: "0.8.28"
};

export default config;
