// Notion flow: Sitter Board: Manage sitter requests

import { SitterBoardPage } from "@/components/sitter-board/sitter-board-page";

export default function MySitterRequestsPage({ searchParams }: PageProps<"/sitter-board/my-requests">) {
  return <SitterBoardPage tab="mine" searchParams={searchParams} />;
}
