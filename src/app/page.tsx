import React from "react";
import { TodoDashboard } from "@/components/todo/TodoDashboard";

interface PageProps {
  params: Promise<any>;
  searchParams: Promise<any>;
}

export default async function Home(props: PageProps) {
  const { params, searchParams } = props;

  // Resolve the promises to satisfy Next.js 15/16 requirements
  await params;
  await searchParams;

  return <TodoDashboard />;
}
