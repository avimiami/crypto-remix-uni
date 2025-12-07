import React from 'react';
import { useAccount, useConnect, useDisconnect } from 'wagmi';
import { InjectedConnector } from 'wagmi/connectors/injected';
import CourseList from '../components/CourseList';
import Faucet from '../components/Faucet';
import TokenInfo from '../components/TokenInfo';
import styles from '../styles/Home.module.css';

export default function Home() {
  const { address, isConnected } = useAccount();
  const { connect } = useConnect({
    connector: new InjectedConnector(),
  });
  const { disconnect } = useDisconnect();

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1 className={styles.title}>Crypto Education University</h1>
        <div className={styles.wallet}>
          {isConnected ? (
            <div>
              <p className={styles.address}>{`${address?.slice(0, 6)}...${address?.slice(-4)}`}</p>
              <button onClick={() => disconnect()} className={styles.button}>Disconnect</button>
            </div>
          ) : (
            <button onClick={() => connect()} className={styles.button}>Connect Wallet</button>
          )}
        </div>
      </header>

      <main className={styles.main}>
        {isConnected ? (
          <>
            <div className={styles.tokenSection}>
              <TokenInfo />
              <Faucet />
            </div>
            <div className={styles.courseSection}>
              <h2 className={styles.sectionTitle}>Available Courses</h2>
              <CourseList />
            </div>
          </>
        ) : (
          <div className={styles.connectPrompt}>
            <p>Connect your wallet to access the Crypto Education University</p>
            <button onClick={() => connect()} className={styles.buttonLarge}>Connect Wallet</button>
          </div>
        )}
      </main>

      <footer className={styles.footer}>
        <p>© {new Date().getFullYear()} Crypto Education University</p>
      </footer>
    </div>
  );
}
