"use client";
import Link from "next/link";
import { useState } from "react";
import {
  Abstraxion,
  useAbstraxionAccount,
  useAbstraxionSigningClient,
  useAbstraxionClient,
  useModal,
} from "@burnt-labs/abstraxion";
import { Button } from "@burnt-labs/ui";
import "@burnt-labs/ui/dist/index.css";
import type { ExecuteResult } from "@cosmjs/cosmwasm-stargate";

const contractAddress =
  "xion1n2kyer7kxhgqvfvj4sj5tukqd67y3hhe8ufpuy39qezqx5gnrewqzvlgus";

type ExecuteResultOrUndefined = ExecuteResult | undefined;

export default function Page(): JSX.Element {
  // Abstraxion hooks
  const { data: account } = useAbstraxionAccount();
  const { client, signArb, logout } = useAbstraxionSigningClient();
  const { client: queryClient } = useAbstraxionClient();

  // Count
  const [total_supply, setTotal_supply] = useState<string | null>(null);
  const [count, setCount] = useState<string | null>(null);
  

  // General state hooks
  const [, setShowModal]: [
    boolean,
    React.Dispatch<React.SetStateAction<boolean>>,
  ] = useModal();
  const [loading_1, setLoading_1] = useState(false);
  const [loading_2, setLoading_2] = useState(false);
  const [executeResult, setExecuteResult] =
    useState<ExecuteResultOrUndefined>(undefined);

  const blockExplorerUrl = `https://www.mintscan.io/xion-testnet/tx/${executeResult?.transactionHash}`;

  function getTimestampInSeconds(date: Date | null): number {
    if (!date) return 0;
    const d = new Date(date);
    return Math.floor(d.getTime() / 1000);
  }
  
  const getTotalSupply = async () => {
    //console.log("Get Balance");
    setLoading_1(true);
    //setError(null);

    if (!queryClient) {
      console.error('Query client not available');
      setLoading_1(false);
      return;
    }

    try {
      // Query the contract
      const response = await queryClient.queryContractSmart(contractAddress, {
        token_info: {},
      });
      
      setTotal_supply(response.total_supply);

      console.log("Get Token Info:", response);
    } catch (error) {
        console.error('Error querying contract:', error);
        //setError('Failed to query the contract. Please try again.');
    } finally {
      setLoading_1(false);
    }
  };

  const execute_transfer = async () => {
    //console.log("Get Balance");
    setLoading_2(true);
    //setError(null);

    if (!queryClient) {
      console.error('Query client not available');
      setLoading_2(false);
      return;
    }

    try {
      // Query the contract
      const response = await queryClient.queryContractSmart(contractAddress, {
        minter: {},
      });
      
      //setCount(response.txhash);

      console.log("Transfer response:", response);
    } catch (error) {
        console.error('Error querying contract:', error);
        //setError('Failed to query the contract. Please try again.');
    } finally {
      setLoading_2(false);
    }
  };

  const now = new Date();
  now.setSeconds(now.getSeconds() + 15);
  const oneYearFromNow = new Date();
  oneYearFromNow.setFullYear(oneYearFromNow.getFullYear() + 1);

  return (
    <main className="m-auto flex min-h-screen max-w-xs flex-col items-center justify-center gap-4 p-4">
      <h1 className="text-2xl font-bold tracking-tighter text-white">
        ABSTRAXION
      </h1>
      <Button
        fullWidth
        onClick={() => {
          setShowModal(true);
        }}
        structure="base"
      >
        {account.bech32Address ? (
          <div className="flex items-center justify-center">VIEW ACCOUNT</div>
        ) : (
          "CONNECT"
        )}
      </Button>
      {client ? (
        <>
          <Button
            disabled={loading_1}
            fullWidth
            onClick={() => {
              void execute_transfer();
            }}
            structure="base"
          >
            {loading_2 ? "LOADING..." : "Get Total Supply"}
          </Button>
          <Button
            disabled={loading_2}
            fullWidth
            onClick={() => {
              void getTotalSupply();
            }}
            structure="base"
          >
            {loading_1 ? "LOADING..." : "Total Supply"}
          </Button>
          {logout ? (
            <Button
              disabled={loading_1 || loading_2}
              fullWidth
              onClick={() => {
                logout();
              }}
              structure="base"
            >
              LOGOUT
            </Button>
          ) : null}
        </>
      ) : null}
      <Abstraxion
        onClose={() => {
          setShowModal(false);
        }}
      />
      {total_supply ? (
        <div className="border-2 border-primary rounded-md p-4 flex flex-row gap-4">
              <div className="flex flex-row gap-6">
                <div>
                  Total Supply:
                </div>
                <div>
                  {total_supply}
                </div>
              </div>
            </div>
      ) : null}
       {count ? (
        <div className="border-2 border-primary rounded-md p-4 flex flex-row gap-4">
              <div className="flex flex-row gap-6">
                <div>
                  Count:
                </div>
                <div>
                  {count}
                </div>
              </div>
            </div>
      ) : null}
    </main>
  );
}