export interface Notice {
  id: number
  message: string
  error: boolean
}

export const noticeEvent = 'sidedeck:notice'
let nextNotice = 0

export function notify(message: string, error = false): void {
  window.dispatchEvent(
    new CustomEvent<Notice>(noticeEvent, {
      detail: { id: ++nextNotice, message, error }
    })
  )
}
