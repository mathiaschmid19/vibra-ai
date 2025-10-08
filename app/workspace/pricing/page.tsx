import { PricingTable } from "@clerk/nextjs";
import React from "react";

function Pricing() {
  return (
    <div>
      <div
        style={{
          maxWidth: "800px",
          margin: "0 auto",
          justifyContent: "center",
          alignItems: "center",
          display: "flex",
          flexDirection: "column",
          height: "90vh",
        }}
      >
        <h1 className="text-3xl font-bold mb-4">Pricing</h1>
        <p className="text-lg text-gray-600 mb-10">
          Choose the plan that best fits your needs.
        </p>
        <PricingTable />
      </div>
    </div>
  );
}

export default Pricing;
