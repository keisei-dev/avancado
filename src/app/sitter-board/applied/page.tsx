// Notion flow: Applied tab, Withdraw sitter application

import { SitterBoardPage } from "@/components/sitter-board/sitter-board-page";

export default function AppliedSitterRequestsPage({ searchParams }: PageProps<"/sitter-board/applied">) {
  return <SitterBoardPage tab="applied" searchParams={searchParams} />;
}
