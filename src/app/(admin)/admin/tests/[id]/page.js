import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/db";
import TestQuestionsManager from "@/components/admin/TestQuestionsManager";
import TestSectionsManager from "@/components/admin/TestSectionsManager";
import TestDetailTabs from "@/components/admin/TestDetailTabs";
import {
  getTestStatusClass,
  TEST_TYPES,
  testTypeHasSections,
} from "@/lib/constants";
import CloudinaryImage from "@/components/CloudinaryImage";

export default async function TestDetailPage({ params }) {
  const { id } = await params;

  const test = await db.test.findUnique({
    where: { id },
    include: {
      exam: true,
      level: true,
      subject: true,
      chapter: true,
      topic: true,
      testQuestions: {
        orderBy: { order: "asc" },
        include: {
          question: {
            include: {
              topic: {
                include: {
                  chapter: { include: { subject: true } },
                },
              },
            },
          },
          section: true,
        },
      },
      _count: {
        select: { testAttempts: true },
      },
    },
  });

  if (!test) notFound();

  const testType = TEST_TYPES.find((t) => t.value === test.testType);
  const hasSections = testTypeHasSections(test.testType);

  // Build scope breadcrumb
  const scopeBreadcrumb = [
    test.subject?.name,
    test.chapter?.name,
    test.topic?.name,
  ]
    .filter(Boolean)
    .join(" › ");

  // Fetch subjects for section subject picker
  const subjects = hasSections
    ? await db.subject.findMany({
        where: { examId: test.examId },
        orderBy: { name: "asc" },
        select: { id: true, name: true },
      })
    : [];

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* ── Header ── */}
      <div>
        <Link
          href="/admin/tests"
          className="text-sm text-primary hover:underline inline-flex items-center gap-1 mb-4"
        >
          ← Back to Tests
        </Link>

        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span
                className={`text-xs font-semibold px-2 py-0.5 rounded-full ${getTestStatusClass(test.status)}`}
              >
                {test.status}
              </span>
              {test.accessType === "PREMIUM" && (
                <span className="text-xs font-bold bg-purple-100 dark:bg-purple-950/30 text-purple-700 dark:text-purple-400 px-2 py-0.5 rounded-full">
                  ⭐ PREMIUM
                </span>
              )}
              {test.level && (
                <span className="text-xs font-semibold bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                  <CloudinaryImage
                    src={test.level.badge}
                    alt={`Level ${test.level.number}`}
                    width={20}
                    height={20}
                    type="level"
                    className="inline-block mr-1"
                  />
                  Level {test.level.number}
                </span>
              )}
            </div>
            <h1 className="font-heading text-2xl sm:text-3xl font-extrabold">
              {test.title}
            </h1>
            {test.description && (
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                {test.description}
              </p>
            )}
            {scopeBreadcrumb && (
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                📂 Scope: <span className="font-medium">{scopeBreadcrumb}</span>
              </p>
            )}
          </div>
          <Link
            href={`/admin/tests/${test.id}/edit`}
            className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 hover:border-primary font-semibold px-4 py-2 rounded-xl text-sm"
          >
            Edit Settings
          </Link>
        </div>
      </div>

      {/* ── Info Cards ── */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
        <InfoCard label="Exam" value={test.exam.name} icon={test.exam.icon} />
        <InfoCard label="Type" value={testType?.label} icon={testType?.icon} />
        <InfoCard
          label="Duration"
          value={`${test.duration} min`}
          icon="/staticIcons/time-spend.webp"
        />
        <InfoCard
          label="Questions"
          value={test.totalQuestions}
          icon="/staticIcons/question.webp"
        />
        <InfoCard
          label="Marks"
          value={test.totalMarks}
          icon="/staticIcons/best-score.webp"
        />
        <InfoCard
          label="Attempts"
          value={test._count.testAttempts}
          icon="/staticIcons/users.webp"
        />
      </div>

      {/* ── Tabs ── */}
      <TestDetailTabs
        hasSections={hasSections}
        questionsSlot={<TestQuestionsManager key="questions" test={test} />}
        sectionsSlot={
          <TestSectionsManager key="sections" test={test} subjects={subjects} />
        }
      />
    </div>
  );
}

function InfoCard({ label, value, icon }) {
  return (
    <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl p-4">
      <div className="text-xs text-gray-500">{label}</div>
      <div className="font-bold text-sm mt-1">
        <div className="flex items-center gap-1">
          <CloudinaryImage
            src={icon}
            alt={label}
            width={20}
            height={20}
            type="icon"
            className="inline-block mr-1"
          />
          {value}
        </div>
      </div>
    </div>
  );
}
