import { SitterBoardPage } from "@/components/sitter-board/sitter-board-page";

export default function SitterBoardIndexPage({ searchParams }: PageProps<"/sitter-board">) {
  return <SitterBoardPage tab="all" searchParams={searchParams} />;
}
