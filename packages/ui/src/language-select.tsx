import { tokens } from '@kairo/tokens'
import { Icon } from './icon'
import { Box } from './layout'
import { PlainSelect } from './plain'

type LanguageSelectProps = {
  /** Accessible name of the control. */
  label: string
  value: string
  options: readonly { value: string; label: string }[]
  onChange: (value: string) => void
  /** Only the globe, without the list. */
  collapsed?: boolean
  /** Without border or fill, for a page that frames it. */
  plain?: boolean
}

function LanguageSelect({ label, value, options, onChange, collapsed = false, plain = false }: LanguageSelectProps) {
  return (
    <Box display="flex" alignItems="center" gap={8} height={30} width={plain ? 132 : undefined} paddingHorizontal={collapsed ? 0 : 9} justifyContent={collapsed ? 'center' : 'flex-start'} borderRadius={7} borderWidth={plain ? 0 : 1} borderStyle="solid" borderColor={tokens['color.line']} backgroundColor={plain ? 'transparent' : 'var(--kairo-color-bg)'}>
      <Icon name="globe" size={14} color={tokens['color.faint']} />
      {!collapsed && (
        <PlainSelect aria-label={label} value={value} onChange={(event) => onChange(event.target.value)} flexGrow={1} flexShrink={1} flexBasis="0%" minWidth={0} backgroundColor="transparent" borderWidth={0} fontSize={12.5} color={tokens['color.text']} cursor="pointer">
          {options.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </PlainSelect>
      )}
    </Box>
  )
}

export { LanguageSelect }
