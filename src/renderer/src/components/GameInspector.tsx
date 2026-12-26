import { useMemo } from 'react'
import { useDownload } from '../hooks/useDownload'
import GameDetailsDialog, { type GameDetailsDialogProps } from './GameDetailsDialog'

export default function GameInspector(
  props: Omit<GameDetailsDialogProps, 'downloadStatusMap' | 'inline'>
): React.JSX.Element {
  const { queue } = useDownload()
  const item = queue.find(({ releaseName }) => releaseName === props.game?.releaseName)
  const statuses = useMemo<GameDetailsDialogProps['downloadStatusMap']>(() => {
    if (!item) return new Map()
    return new Map([
      [
        item.releaseName,
        {
          status: item.status,
          progress:
            item.status === 'Extracting' ? (item.extractProgress ?? 0) : (item.progress ?? 0),
          downloadPath: item.downloadPath,
          error: item.error
        }
      ]
    ])
  }, [item])
  return <GameDetailsDialog {...props} inline downloadStatusMap={statuses} />
}
