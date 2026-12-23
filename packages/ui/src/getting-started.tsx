import { useKeyboardCommands } from './lib/keyboard-commands'
import { tokens } from '@kairo/tokens'
import { Button } from './button'
import { Icon } from './icon'
import { Kbd } from './kbd'
import { Box, Pressable, Text } from './layout'
import { px } from './lib/units'
import { useMinWidth } from './lib/use-min-width'
import { Skeleton } from './loading'

// The five tasks of the first week. The person decides the order.

type GettingStartedTask = {
  id: string
  title: string
  detail?: string
  state: 'done' | 'next' | 'pending'
  onPress?: () => void
  /** Without permission: dimmed; the detail says who can do it. */
  disabled?: boolean
  /** The connection was lost: a message and how to recover, in the task itself. */
  error?: { message: string; actionLabel: string; onAction: () => void }
}

type GettingStartedProps = {
  title: string
  /** "2/5". */
  progress?: string
  tasks: readonly GettingStartedTask[]
  loading?: boolean
  /** "Four keys are enough"; hidden on narrow screens. */
  keys?: { title: string; items: readonly { keys: readonly string[]; label: string }[] }
  hideLabel?: string
  onHide?: () => void
}

function Task({ task }: { task: GettingStartedTask }) {
  const done = task.state === 'done'
  const next = task.state === 'next'
  const press = task.disabled ? undefined : task.onPress
  const text = (
    <Box display="flex" flexDirection="column" gap={2} flexGrow={1} flexShrink={1} flexBasis="0%" minWidth={0}>
      <Text fontSize={13} fontWeight={500} color={tokens['text.primary']}>
        {task.title}
      </Text>
      {task.detail && (
        <Text fontSize={12.5} lineHeightRatio={1.45} color={tokens['text.secondary']}>
          {task.detail}
        </Text>
      )}
    </Box>
  )
  const mark = (
    <Box
      aria-hidden
      display="flex"
      alignItems="center"
      justifyContent="center"
      flexShrink={0}
      width={22}
      height={22}
      borderRadius={px(tokens['radius.pill'])}
      borderStyle="solid"
      borderWidth={done ? 0 : next ? 2 : 1.5}
      borderColor={next ? tokens['accent.default'] : tokens['border.strong']}
      backgroundColor={done ? tokens['color.ok-solid'] : undefined}
    >
      {done && <Icon name="check" size={12} color={tokens['text.onAccent']} />}
    </Box>
  )
  return (
    <Box
      tag="li"
      aria-current={next ? ('step' as never) : undefined}
      display="flex"
      flexDirection="column"
      gap={6}
      paddingVertical={10}
      paddingHorizontal={8}
      borderRadius={px(tokens['radius.card'])}
      backgroundColor={next ? tokens['accent.soft'] : undefined}
      hoverStyle={next || task.disabled ? undefined : { backgroundColor: tokens['surface.hover'] }}
      opacity={task.disabled ? 0.6 : 1}
    >
      {press ? (
        <Pressable type="button" onClick={press} display="flex" gap={12} width="100%" textAlign="left">
          {mark}
          {text}
        </Pressable>
      ) : (
        <Box display="flex" gap={12}>
          {mark}
          {text}
        </Box>
      )}
      {task.error && (
        <Box role="alert" display="flex" alignItems="center" gap={8} paddingLeft={34}>
          <Text fontSize={12.5} color={tokens['color.bad-ink']}>
            {task.error.message}
          </Text>
          <Button variant="link" size="sm" onPress={task.error.onAction}>
            {task.error.actionLabel}
          </Button>
        </Box>
      )}
    </Box>
  )
}

function GettingStarted({ title, progress, tasks, loading, keys, hideLabel, onHide }: GettingStartedProps) {
  const keyboard = useKeyboardCommands()
  const wide = useMinWidth(px(tokens['layout.breakpoint-mobile']))
  return (
    <Box display="flex" flexDirection="column" gap={20}>
      <Box display="flex" alignItems="baseline" justifyContent="space-between" gap={8}>
        <Text tag="h2" display="block" margin={0} fontSize={20} fontWeight={600} letterSpacing={-0.4} color={tokens['text.primary']}>
          {title}
        </Text>
        {progress && !loading && (
          <Text font="mono" fontSize={12} color={tokens['text.tertiary']}>
            {progress}
          </Text>
        )}
      </Box>
      {loading ? (
        <Box display="flex" gap={12} aria-busy>
          <Skeleton width={22} height={22} borderRadius={px(tokens['radius.pill'])} />
          <Box display="flex" flexDirection="column" gap={8} flexGrow={1} flexShrink={1} flexBasis="0%">
            <Skeleton height={12} width="60%" />
            <Skeleton height={10} width="85%" />
          </Box>
        </Box>
      ) : (
        <Box tag="ol" display="flex" flexDirection="column" gap={4} margin={0} marginHorizontal={-8} padding={0} listStyle="none">
          {tasks.map((task) => (
            <Task key={task.id} task={task} />
          ))}
        </Box>
      )}
      {wide && keyboard && keys && (
        <Box display="flex" flexDirection="column" gap={8}>
          <Text font="mono" fontSize={10.5} letterSpacing={0.63} textTransform="uppercase" color={tokens['text.tertiary']}>
            {keys.title}
          </Text>
          {keys.items.map((entry) => (
            <Box key={entry.label} display="flex" alignItems="center" gap={8}>
              <Box display="flex" gap={3} width={64}>
                {entry.keys.map((key) => (
                  <Kbd key={key}>{key}</Kbd>
                ))}
              </Box>
              <Text fontSize={12.5} color={tokens['text.secondary']}>
                {entry.label}
              </Text>
            </Box>
          ))}
        </Box>
      )}
      {onHide && hideLabel && (
        <Box display="flex">
          <Button variant="link" size="sm" onPress={onHide}>
            {hideLabel}
          </Button>
        </Box>
      )}
    </Box>
  )
}

export { GettingStarted }
export type { GettingStartedProps, GettingStartedTask }
