import mittEvent, { type Emitter } from 'mitt'

type Events = {
    'append-node': any
    'update-task-status': any
    'filter-menu': any
    'is-loading': any
    'no-loading': any
    'user-login': void
    'user-logout': void
}

const mitt: Emitter<Events> = mittEvent<Events>()

export default mitt
