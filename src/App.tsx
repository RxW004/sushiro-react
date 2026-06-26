import { useState, useEffect } from 'react'
import StoreCard from './components/StoreCard'
import './App.css'

interface StoreListParams {
    latitude: number
    longitude: number
    numResults?: number
    region?: string
}

interface Store {
    address: string
    area: string
    cancellationMobileMinutes: number
    cancellationReservationMinutes: number
    checkinStatus: string
    clientVersion: string
    commencementDate: string
    counterReservationsAllowed: boolean
    countersCapacity: number
    distance: string
    forceLocalMode: boolean
    id: number
    isAgs: boolean
    latitude: number
    localTicketingStatus: string
    longitude: number
    maxCustomersMobileCounter: number
    maxCustomersMobileCounter2: number
    maxCustomersMobileCounter3: number
    maxCustomersMobileTable: number
    maxCustomersReservationCounter: number
    maxCustomersReservationCounter2: number
    maxCustomersReservationCounter3: number
    maxCustomersReservationTable: number
    minCustomersMobileCounter: number
    minCustomersMobileCounter2: number
    minCustomersMobileCounter3: number
    minCustomersMobileTable: number
    minCustomersReservationCounter: number
    minCustomersReservationCounter2: number
    minCustomersReservationCounter3: number
    minCustomersReservationTable: number
    name: string
    nameEn: string
    nameKana: string
    netTicketStatus: string
    openDate: string | null
    pairReservationsAllowed: boolean
    region: string
    remoteTicketingManualStatus: string
    requireNetTicketLogin: boolean
    reservationStatus: string
    seatConfig: number
    showCheckinCode: boolean
    showCheckinCodeDialog: boolean
    sortOrder: number
    storeStatus: string
    tablesCapacity: number
    timezone: string
    wait: number
    waitShowType: number
    waitTimeCap: number
    waitTimeCounter: number
    waitingGroup: number
    waitingGroupCounter: number
    waitingGroupPair: number
    waitingGroupTable: number
}

interface StoreListResponse {
    data: {
        storeList: Store[]
    }
}

async function fetchStoreList({ latitude, longitude, numResults = 100, region = 'HK' }: StoreListParams) {
    const params = new URLSearchParams({
        latitude: String(latitude),
        longitude: String(longitude),
        numresults: String(numResults),
        region,
    })
    const res = await fetch(`/api/2.0/info/storelist?${params}`)
    if (!res.ok) throw new Error('Failed to fetch store list')
    return res.json() as Promise<StoreListResponse>
}

function App() {
    const [stores, setStores] = useState<Store[]>([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [searchQuery, setSearchQuery] = useState('')
    const [selectedArea, setSelectedArea] = useState('')

    useEffect(() => {
        setLoading(true)
        fetchStoreList({ latitude: 22, longitude: 114 })
            .then((data) => setStores(data))
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false))
    }, [])

    if (loading) return <p>Loading stores...</p>
    if (error) return <p>Error: {error}</p>

    const areas = [...new Set(stores.map((s) => s.area))].sort()

    const filtered = stores.filter((s) => {
        const matchArea = !selectedArea || s.area === selectedArea
        const query = searchQuery.toLowerCase()
        const matchSearch = !query ||
            s.name.toLowerCase().includes(query) ||
            s.address.toLowerCase().includes(query) ||
            s.area.toLowerCase().includes(query)
        return matchArea && matchSearch
    })

    const sorted = [...filtered].sort((a, b) => a.area.localeCompare(b.area))

    console.log(stores)

    return (
        <>
            <div className="filter-bar">
                <input
                    type="text"
                    placeholder="Search stores..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
                <select
                    value={selectedArea}
                    onChange={(e) => setSelectedArea(e.target.value)}
                >
                    <option value="">All Areas</option>
                    {areas.map((area) => (
                        <option key={area} value={area}>{area}</option>
                    ))}
                </select>
            </div>
            <div className="store-list">
                {sorted.length ? sorted.map((store, i) => (
                    <StoreCard key={i} store={store} />
                )) : <p className="no-results">No stores found</p>}
            </div>
        </>
    )
}

export default App
