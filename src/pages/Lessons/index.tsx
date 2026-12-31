import PageFrame from '@/components/PageFrame'
import { Disclosure } from '@/components/ui/disclosure'
import { Segmented } from '@/components/ui/segmented'
import { useBackToPractice } from '@/hooks/useBackToPractice'
import { useEffect, useMemo, useState } from 'react'

type Lesson = {
  id: string
  level: string
  order: number
  title: string
  formula: string
  explanation_hinglish: string
  examples: { en: string; hinglish: string }[]
  vocabulary: { word: string; meaning_hinglish: string }[]
  exercise: string
  answer: string
}

const LEVELS = ['ALL', 'A0', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'IELTS'] as const

export default function LessonsPage() {
  const onBack = useBackToPractice()
  const [lessons, setLessons] = useState<Lesson[]>([])
  const [level, setLevel] = useState<string>('ALL')
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    fetch('./data/course-lessons.json')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.json() as Promise<Lesson[]>
      })
      .then((data) => {
        if (!cancelled) {
          setLessons(Array.isArray(data) ? data : [])
          setIsLoading(false)
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load lessons')
          setIsLoading(false)
        }
      })
    return () => {
      cancelled = true
    }
  }, [])

  const availableLevels = useMemo(() => {
    const present = new Set(lessons.map((l) => l.level))
    return LEVELS.filter((lvl) => lvl === 'ALL' || present.has(lvl)).map((lvl) => ({
      value: lvl,
      name: lvl === 'ALL' ? 'All' : lvl,
    }))
  }, [lessons])

  const filtered = useMemo(() => (level === 'ALL' ? lessons : lessons.filter((l) => l.level === level)), [lessons, level])

  return (
    <PageFrame title="English to IELTS Course" onClose={onBack}>
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 pb-12">
        <p className="text-sm leading-relaxed text-muted-foreground">
          70 structured lessons taking you from A0 foundation to IELTS with simple Hinglish explanations, formulas, examples, and quick exercises.
        </p>

        {availableLevels.length > 1 && (
          <div className="overflow-x-auto pb-1">
            <Segmented label="Course level" options={availableLevels} value={level} onChange={setLevel} size="sm" />
          </div>
        )}

        {isLoading && <p className="text-sm text-muted-foreground">Loading lessons...</p>}
        {error && <p className="text-sm text-destructive">Could not load course lessons ({error}).</p>}

        <div className="flex flex-col gap-3">
          {filtered.map((lesson) => (
            <Disclosure
              key={lesson.id}
              isFramed
              title={
                <span className="flex flex-wrap items-center gap-2 text-left text-[15px] font-medium text-foreground">
                  <span className="rounded bg-brand-soft px-2 py-0.5 text-xs font-semibold text-brand">{lesson.level}</span>
                  <span>
                    {lesson.order}. {lesson.title}
                  </span>
                </span>
              }
            >
              <div className="flex flex-col gap-3 border-t border-border px-4 py-3.5 text-sm leading-relaxed text-secondary-foreground">
                <div className="rounded-lg bg-muted px-3 py-2 font-mono text-[13px] text-foreground">{lesson.formula}</div>
                <p>{lesson.explanation_hinglish}</p>
                {lesson.examples?.length > 0 && (
                  <div>
                    <h4 className="mb-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase">Examples</h4>
                    <ul className="space-y-1">
                      {lesson.examples.map((ex, i) => (
                        <li key={i}>
                          <span className="font-medium text-foreground">{ex.en}</span>
                          <span className="text-muted-foreground"> — {ex.hinglish}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {lesson.vocabulary?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {lesson.vocabulary.map((item) => (
                      <span key={item.word} className="rounded-md bg-accent px-2 py-1 text-xs">
                        <strong className="text-foreground">{item.word}</strong>{' '}
                        <span className="text-muted-foreground">({item.meaning_hinglish})</span>
                      </span>
                    ))}
                  </div>
                )}
                {lesson.exercise && (
                  <div className="rounded-lg border border-border bg-background p-3">
                    <p className="font-medium text-foreground">{lesson.exercise}</p>
                    <Disclosure title={<span className="text-xs font-medium text-brand">Show answer</span>} className="mt-1.5">
                      <p className="pt-1 font-mono text-xs font-semibold text-success">{lesson.answer}</p>
                    </Disclosure>
                  </div>
                )}
              </div>
            </Disclosure>
          ))}
        </div>
      </div>
    </PageFrame>
  )
}
