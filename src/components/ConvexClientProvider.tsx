"use client";

import React, { useMemo } from "react";
import { ConvexProvider, ConvexReactClient } from "convex/react";

const convexUrl =
  process.env.NEXT_PUBLIC_CONVEX_URL ||
  "https://clever-spaniel-724.convex.cloud";

let sharedClient: ConvexReactClient | null = null;

function getSharedConvexClient(): ConvexReactClient {
  if (!sharedClient) {
    sharedClient = new ConvexReactClient(convexUrl);
  }
  return sharedClient;
}

export default function ConvexClientProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const client = useMemo(() => getSharedConvexClient(), []);
  return <ConvexProvider client={client}>{children}</ConvexProvider>;
}
