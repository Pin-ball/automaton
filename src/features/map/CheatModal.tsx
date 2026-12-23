import type { ProgressState, WorldState } from '@src/game/progress.ts'
import { MAX_STARS, worldState } from '@src/game/progress.ts'
import { worlds } from '@src/game/worlds.ts'
import { Button } from '@src/ui/Button.tsx'
import { ChoiceGrid } from '@src/ui/ChoiceGrid.tsx'
import { cn } from '@src/ui/cn.ts'
import { Modal } from '@src/ui/Modal.tsx'
import { Switch } from '@src/ui/Switch.tsx'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

type CheatModalProps = {
  open: boolean
  progress: ProgressState
  onClose: () => void
}

type StateKind = WorldState['kind']

const STATE_KINDS: readonly StateKind[] = ['locked', 'open', 'cleared']

const STAR_COUNTS = Array.from({ length: MAX_STARS }, (_, index) => index + 1)

function chosenState(kind: StateKind, stars: number): WorldState {
  return kind === 'cleared' ? { kind, stars } : { kind }
}

export function CheatModal({ open, progress, onClose }: CheatModalProps) {
  const { t } = useTranslation()
  const [isResetAsked, setIsResetAsked] = useState(false)

  function close() {
    setIsResetAsked(false)
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={close}
      title={t('map.cheats.title')}
      closeLabel={t('map.cheats.close')}
      className="w-[min(680px,92vw)]"
    >
      <div className="flex flex-col gap-5">
        <ul className="flex flex-col gap-2">
          {worlds.map(({ id }, index) => {
            const state = worldState(progress, id)
            const stars = state.kind === 'cleared' ? state.stars : MAX_STARS
            const name = t(`worlds.${id}.name`)

            return (
              <li key={id}>
                <fieldset
                  aria-label={name}
                  className="grid grid-cols-[1fr_13rem_6.5rem] items-center gap-3"
                >
                  <span className="truncate">
                    {t('map.cheats.world', { index: index + 1, name })}
                  </span>
                  <ChoiceGrid
                    columns={3}
                    selected={state.kind}
                    choices={STATE_KINDS.map((kind) => ({
                      value: kind,
                      label: t(`map.cheats.states.${kind}`),
                      content: <span className="text-sm">{t(`map.cheats.states.${kind}`)}</span>,
                    }))}
                    onChoose={(kind) => progress.setWorldState(id, chosenState(kind, stars))}
                  />
                  <div className={cn(state.kind !== 'cleared' && 'invisible')}>
                    <ChoiceGrid
                      columns={3}
                      selected={stars}
                      choices={STAR_COUNTS.map((count) => ({
                        value: count,
                        label: t('map.cheats.stars', { count }),
                        content: <span className="text-sm">{count}</span>,
                      }))}
                      onChoose={(count) =>
                        progress.setWorldState(id, { kind: 'cleared', stars: count })
                      }
                    />
                  </div>
                </fieldset>
              </li>
            )
          })}
        </ul>
        <Switch
          isOn={progress.areChallengesOpen}
          label={t('map.cheats.challenges')}
          description={t('map.cheats.challengesDescription')}
          onToggle={() => progress.setChallengesOpen(!progress.areChallengesOpen)}
        />
        <div className="flex justify-end gap-3">
          {isResetAsked ? (
            <div className="flex gap-3">
              <Button variant="secondary" onClick={() => setIsResetAsked(false)}>
                {t('map.cheats.cancel')}
              </Button>
              <Button
                onClick={() => {
                  progress.reset()
                  setIsResetAsked(false)
                }}
              >
                {t('map.cheats.resetConfirm')}
              </Button>
            </div>
          ) : (
            <Button variant="secondary" onClick={() => setIsResetAsked(true)}>
              {t('map.cheats.reset')}
            </Button>
          )}
        </div>
      </div>
    </Modal>
  )
}
