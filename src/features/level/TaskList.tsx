import { coachTargetProps } from '@src/features/level/coachTarget.ts'
import { LumaAvatar } from '@src/features/level/LumaAvatar.tsx'
import type { Level } from '@src/game/level.ts'
import { taskTarget, taskUnit } from '@src/game/level.ts'
import type { GameWorld, Task } from '@src/game/worlds.ts'
import { useStoreValue } from '@src/runtime/react/useStoreState.ts'
import { Button } from '@src/ui/Button.tsx'
import { cn } from '@src/ui/cn.ts'
import { Panel, PanelTitle } from '@src/ui/Panel.tsx'
import { useTranslation } from 'react-i18next'

type TaskListProps = {
  world: GameWorld
  level: Level | null
  canAskLuma: boolean
  onAskLuma: () => void
}

function TaskProgress({ task, value }: { task: Task; value: number }) {
  const { t } = useTranslation()
  const unit = taskUnit(task)
  if (!unit) return null

  const target = taskTarget(task)
  const progress = { value, target }

  return (
    <span className="flex items-center gap-3">
      <span className="bg-control pixel-corners-sm h-2.5 flex-1">
        <span
          className="bg-cyan block h-full"
          style={{ width: `${Math.min(100, (value / target) * 100)}%` }}
        />
      </span>
      <span className="text-cyan font-mono text-lg">
        {unit === 'seconds'
          ? t('level.secondsProgress', progress)
          : t('level.countProgress', progress)}
      </span>
    </span>
  )
}

function revealTask(element: HTMLLIElement | null) {
  element?.scrollIntoView({ block: 'nearest' })
}

export function TaskList({ world, level, canAskLuma, onAskLuma }: TaskListProps) {
  const { t } = useTranslation()
  const taskIndex = useStoreValue(level, (state) => state.taskIndex, 0)
  const taskValue = useStoreValue(level, (state) => Math.floor(state.taskValue), 0)

  return (
    <Panel
      className="flex min-h-0 flex-1 flex-col gap-3 px-4 py-3.5"
      {...coachTargetProps('tasks')}
    >
      <PanelTitle aside={t('level.tasksDone', { done: taskIndex, total: world.tasks.length })}>
        {t('level.tasks')}
      </PanelTitle>
      <ol className="flex min-h-0 [scrollbar-gutter:stable] flex-col gap-2 overflow-y-auto pr-2">
        {world.tasks.map((task, index) => {
          const isDone = index < taskIndex
          const isCurrent = index === taskIndex

          return (
            <li
              key={task.id}
              ref={isCurrent ? revealTask : undefined}
              className={cn(
                'flex gap-3',
                isCurrent && 'bg-panel-inset pixel-corners-md my-1 px-3 py-3',
                index > taskIndex && 'text-foreground-dim',
              )}
            >
              <i
                role="img"
                aria-label={isDone ? t('level.taskDone') : undefined}
                aria-hidden={!isDone}
                className={cn(
                  'mt-1 size-3.5 shrink-0',
                  isDone ? 'bg-cyan' : 'inset-ring-border inset-ring-2',
                  isCurrent && 'inset-ring-yellow',
                )}
              />
              <span className="flex min-w-0 flex-1 flex-col gap-2">
                <span className="flex items-start gap-2">
                  <span className={cn('flex-1', isCurrent && 'text-lg font-bold')}>
                    {t(`tasks.${task.id}.label`)}
                  </span>
                  {isCurrent && (
                    <Button
                      variant="secondary"
                      size="sm"
                      className="px-1.5"
                      aria-label={t('coach.ask')}
                      title={t('coach.askTitle')}
                      disabled={!canAskLuma}
                      onClick={onAskLuma}
                    >
                      <LumaAvatar isHappy={false} isBlinking={false} className="size-4" />
                    </Button>
                  )}
                </span>
                {isCurrent && (
                  <>
                    <TaskProgress task={task} value={taskValue} />
                    <small className="text-cyan text-sm">{t(`tasks.${task.id}.hint`)}</small>
                  </>
                )}
              </span>
            </li>
          )
        })}
      </ol>
    </Panel>
  )
}
