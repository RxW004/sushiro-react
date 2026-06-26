import { useState, useEffect } from 'react'
import { FaSync } from 'react-icons/fa'

interface Store {
    id: number
    name: string
    address: string
    area: string
    storeStatus: string
    netTicketStatus: string
}

function netTicketLabel(status: string): string {
    switch (status) {
        case 'OFFLINE_MANUAL': return '派籌中'
        case 'OFFLINE_CLOSING': return '停止派籌'
        case 'OFFLINE_CLOSED': return '停止派籌'
        default: return status
    }
}

function storeStatusLabel(status: string): string {
    return status === 'OPEN' ? '營業中' : '閉店中'
}

interface StoreCardProps {
    store: Store
}

interface GroupQueue {
    boothQueue: string[]
    counterQueue: string[]
    mixedQueue: string[]
    reservationBoothQueue: string[]
    reservationCounterQueue: string[]
    reservationQueue: string[]
    separateQueue: number
    storeBoothQueue: string[]
    storeCounterQueue: string[]
    storeQueue: string[]
}

export default function StoreCard({ store }: StoreCardProps) {
    const [queueData, setQueueData] = useState<GroupQueue | null>(null)
    const [loading, setLoading] = useState(false)

    const fetchQueue = () => {
        setLoading(true)
        fetch(`/api/2.0/remote/groupqueues?region=HK&storeid=${store.id}`)
            .then((res) => res.json())
            .then((data) => {
                // console.log('groupqueues', store.id, data)
                setQueueData(data)
            })
            .catch(() => {})
            .finally(() => setLoading(false))
    }

    useEffect(fetchQueue, [store.id])

    const queues = queueData?.storeQueue ?? []

    return (
        <div className="store-card">
            <div className="store-card-header">
                <h3>{store.name}</h3>
                <button className="refresh-btn" onClick={fetchQueue} disabled={loading}>
                    <FaSync className={loading ? 'spin' : ''} />
                </button>
            </div>
            <p className="store-address">{store.address}</p>
            <p className="store-area">{store.area}</p>
            <span className={`store-status status-${store.storeStatus.toLowerCase()}`}>
                {storeStatusLabel(store.storeStatus)}
            </span>
            <span className="net-ticket-label">{netTicketLabel(store.netTicketStatus)}</span>
            {loading && <p className="queue-info">Loading queue...</p>}
            {queues.length > 0 && (
                <div className="queue-info">
                    {queues.map((q) => (
                        <span key={q} className="queue-item">#{q}</span>
                    ))}
                </div>
            )}
        </div>
    )
}
