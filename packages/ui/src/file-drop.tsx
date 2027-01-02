import { createElement, useState } from 'react'
import { tokens } from '@kairo/tokens'
import { AttachmentChip } from './attachment-chip'
import { Box, Text } from './layout'
import { ProgressBar } from './progress-bar'
import { Icon } from './icon'
import { useMinWidth } from './lib/use-min-width'
import { px } from './lib/units'

// Area to upload a file, by dragging it or choosing it. The whole area is a
// <label> with the file input inside, so dragging is never the only way.

type FileDropProps = {
  onFile: (file: File) => void
  /** The file that was read: the area is replaced by its chip. */
  ready?: { name: string; detail: string }
  onRemove?: () => void
  /** Upload in progress, 0 to 1: takes no other file. */
  uploading?: { name: string; value: number; label: string }
  /** Why the last file was refused. */
  error?: string
  disabled?: boolean
  accept?: string
  labels: {
    /** "Drag the file here or choose it". */
    idle: string
    /** Phone, without dragging: "Choose a file". */
    choose: string
    /** "Drop it here". */
    over: string
    /** "Choose another file". */
    again: string
    /** What is accepted. */
    accepts: string
    /** "Remove". */
    remove: string
  }
}

function FileDrop({ onFile, ready, onRemove, uploading, error, disabled, accept, labels }: FileDropProps) {
  const [over, setOver] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const wide = useMinWidth(px(tokens['layout.breakpoint-mobile']))

  if (ready) {
    return <AttachmentChip name={ready.name} detail={ready.detail} removeLabel={labels.remove} onRemove={onRemove} />
  }

  const blocked = disabled || !!uploading
  const take = (file: File | undefined) => {
    if (file && !blocked) onFile(file)
  }
  const dragging = over && !blocked
  const sentence = uploading ? uploading.name : dragging ? labels.over : error ? labels.again : wide ? labels.idle : labels.choose

  return (
    <Box
      tag="label"
      display="flex"
      flexDirection="column"
      alignItems="center"
      justifyContent="center"
      gap={6}
      minHeight={172}
      padding={20}
      borderRadius={px(tokens['radius.dialog'])}
      borderWidth={1.5}
      borderStyle={dragging || error ? 'solid' : 'dashed'}
      borderColor={error ? tokens['color.bad'] : dragging ? tokens['accent.default'] : tokens['accent.line']}
      backgroundColor={dragging || (hovered && !blocked) ? tokens['accent.soft'] : tokens['surface.panel']}
      outlineWidth={focused ? 2 : 0}
      outlineStyle="solid"
      outlineColor={tokens['accent.default']}
      opacity={disabled ? 0.6 : 1}
      cursor={blocked ? 'default' : 'pointer'}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      {...({
        onDragOver: (event: { preventDefault: () => void }) => {
          event.preventDefault()
          setOver(true)
        },
        onDragLeave: () => setOver(false),
        onDrop: (event: { preventDefault: () => void; dataTransfer: { files: FileList } }) => {
          event.preventDefault()
          setOver(false)
          take(event.dataTransfer.files[0])
        },
      } as object)}
    >
      <Icon name="upload" size={24} color={tokens['accent.ink']} />
      <Text textAlign="center" fontSize={15} fontWeight={600} color={tokens['text.primary']}>{sentence}</Text>
      {uploading ? (
        <Box width="100%" maxWidth={280} display="flex" flexDirection="column" alignItems="center" gap={6}>
          <Text font="mono" fontSize={12} color={tokens['text.tertiary']}>{uploading.label}</Text>
          <Box alignSelf="stretch">
            <ProgressBar value={uploading.value} label={uploading.label} hideLegend />
          </Box>
        </Box>
      ) : error ? (
        <Text role="alert" textAlign="center" fontSize={12.5} color={tokens['color.bad-ink']}>{error}</Text>
      ) : (
        <Text textAlign="center" fontSize={12.5} color={tokens['text.tertiary']}>{labels.accepts}</Text>
      )}
      {createElement('input', {
        type: 'file',
        accept,
        disabled: blocked,
        onChange: (event: { target: HTMLInputElement }) => {
          take(event.target.files?.[0])
          event.target.value = ''
        },
        onFocus: () => setFocused(true),
        onBlur: () => setFocused(false),
        style: { position: 'absolute', width: 1, height: 1, opacity: 0 },
      })}
    </Box>
  )
}

export { FileDrop }
export type { FileDropProps }
