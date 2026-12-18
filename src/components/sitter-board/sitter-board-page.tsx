import { Suspense } from "react";
import { connection } from "next/server";
import { getMyPetsForSitter, getSitterBoard } from "@/app/sitter-board/actions";
import {
  SitterBoardView,
  type SitterBoardTab,
} from "@/components/sitter-board/sitter-board-view";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

// Shows the board with loading cards first, then the data from the server
export function SitterBoardPage({
  tab,
  searchParams,
}: {
  tab: SitterBoardTab;
  searchParams: SearchParams;
}) {
  return (
    <Suspense fallback={<SitterBoardView tab={tab} />}>
      <BoardWithData tab={tab} searchParams={searchParams} />
    </Suspense>
  );
}

async function BoardWithData({
  tab,
  searchParams,
}: {
  tab: SitterBoardTab;
  searchParams: SearchParams;
}) {
  // Data is per user, so build it on each request
  await connection();
  const [params, board, pets] = await Promise.all([
    searchParams,
    getSitterBoard(),
    getMyPetsForSitter(),
  ]);
  const status = typeof params.status === "string" ? params.status : null;

  return (
    <SitterBoardView
      tab={tab}
      initial={{
        board: board.success && board.data ? board.data : null,
        error: board.success ? null : (board.error ?? "Failed to fetch sitter requests."),
        pets: pets.success && pets.data ? pets.data : [],
        status,
        deleted: params.deleted !== undefined,
      }}
    />
  );
}
