import React from "react";
import AppRouter from './routes/AppRouter';
import './App.css';
import TokenListener from "./Components/TokenListener/TokenListener";

export default function App() {
  return (
    <>
      <TokenListener />
      <AppRouter />
    </>
  );
}
