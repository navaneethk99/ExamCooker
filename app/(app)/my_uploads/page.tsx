import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/app/auth";
import Image from "@/app/components/common/AppImage";
import { getPastPapersByAuthor } from "@/lib/data/pastPapers";
import { parsePaperTitle } from "@/lib/paperTitle";

function getDisplayTitle(title: string) {
    const parsed = parsePaperTitle(title);
    return parsed.courseName?.trim() || parsed.cleanTitle || title.replace(/\.pdf$/i, "");
}

function getPaperMeta(title: string) {
    const parsed = parsePaperTitle(title);
    return [
        parsed.examType,
        parsed.slot ? `Slot ${parsed.slot}` : undefined,
        parsed.academicYear ?? parsed.year,
        parsed.courseCode,
    ]
        .filter(Boolean)
        .join(" | ");
}

export default async function MyUploadsPage() {
    const session = await auth();

    if (!session?.user?.id) {
        redirect("/landing");
    }

    const uploads = await getPastPapersByAuthor(session.user.id);

    return (
        <div className="min-h-screen px-4 py-8 text-black dark:text-[#D5D5D5]">
            <div className="mx-auto w-full max-w-6xl">
                <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <h1 className="text-3xl font-bold">My uploads</h1>
                        <p className="mt-2 text-sm text-black/70 dark:text-white/70">
                            Track the approval status of the past papers you have uploaded.
                        </p>
                    </div>
                    <Link
                        href="/past_papers/create"
                        className="inline-flex w-fit items-center border-2 border-black bg-[#3BF4C7] px-4 py-2 font-semibold text-black transition hover:-translate-x-0.5 hover:-translate-y-0.5 dark:border-[#D5D5D5] dark:bg-[#0C1222] dark:text-[#D5D5D5]"
                    >
                        Upload another paper
                    </Link>
                </div>

                {uploads.length === 0 ? (
                    <div className="border-2 border-black/10 bg-[#5FC4E7]/30 p-8 text-center dark:border-white/10 dark:bg-[#ffffff]/5">
                        <p className="text-lg font-semibold">No past papers uploaded yet.</p>
                        <p className="mt-2 text-sm text-black/70 dark:text-white/70">
                            Upload your first paper to see it here.
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                        {uploads.map((paper) => {
                            const metadata = getPaperMeta(paper.title);
                            const approved = paper.isClear;

                            return (
                                <div
                                    key={paper.id}
                                    className="flex h-full flex-col border-2 border-[#5FC4E7] bg-[#5FC4E7]/35 p-5 transition-colors dark:border-white/20 dark:bg-[#ffffff]/5"
                                >
                                    <div className="relative mb-4 h-44 overflow-hidden bg-[#d9d9d9]">
                                        <Image
                                            src={paper.thumbNailUrl || "/assets/ExamCooker.png"}
                                            alt={paper.title}
                                            fill
                                            className="object-cover"
                                        />
                                    </div>

                                    <div className="mb-3 flex items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <h2 className="truncate text-lg font-semibold">
                                                {getDisplayTitle(paper.title)}
                                            </h2>
                                            {metadata ? (
                                                <p className="mt-1 text-xs text-black/70 dark:text-white/70">
                                                    {metadata}
                                                </p>
                                            ) : null}
                                        </div>
                                        <span
                                            className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                                                approved
                                                    ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300"
                                                    : "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300"
                                            }`}
                                        >
                                            {approved ? "Approved" : "Pending"}
                                        </span>
                                    </div>

                                    <p className="text-sm text-black/80 dark:text-white/80">
                                        {approved
                                            ? "This paper is approved and visible in the public past papers list."
                                            : "This paper is waiting for admin approval before it appears publicly."}
                                    </p>

                                    <p className="mt-3 text-xs text-black/60 dark:text-white/60">
                                        Uploaded on {paper.createdAt.toLocaleDateString("en-US", {
                                            year: "numeric",
                                            month: "short",
                                            day: "numeric",
                                        })}
                                    </p>

                                    <div className="mt-5 flex gap-3">
                                        <Link
                                            href={`/past_papers/${paper.id}`}
                                            className="inline-flex items-center border border-black px-3 py-2 text-sm font-semibold transition hover:-translate-x-0.5 hover:-translate-y-0.5 dark:border-[#D5D5D5]"
                                        >
                                            View paper
                                        </Link>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
