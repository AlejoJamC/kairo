import { createContext, useContext } from 'react'

// Whether keyboard commands work in the app. Off, no key hint is drawn and the
// pieces ignore their key combinations. Typing, focus and Escape keep working.

const KeyboardCommandsContext = createContext(true)

const useKeyboardCommands = () => useContext(KeyboardCommandsContext)

export { KeyboardCommandsContext, useKeyboardCommands }
