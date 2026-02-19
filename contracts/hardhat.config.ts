import { HardhatUserConfig } from "hardhat/config";
import "@nomicfoundation/hardhat-toolbox";
import * as dotenv from "dotenv";

dotenv.config();

const config: HardhatUserConfig = {
  solidity: {
    version: "0.8.28",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
    },
  },
  networks: {
    somniaTestnet: {
      url: "https://dream-rpc.somnia.network",
      chainId: 50312,
      accounts: process.env.PRIVATE_KEY && process.env.PRIVATE_KEY.length === 64
        ? [`0x${process.env.PRIVATE_KEY}`]
        : process.env.PRIVATE_KEY && process.env.PRIVATE_KEY.length === 66
        ? [process.env.PRIVATE_KEY]
        : [],
    },
  },
};

export default config;
