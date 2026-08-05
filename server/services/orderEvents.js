import { EventEmitter } from 'node:events'

const orderEvents = new EventEmitter()
orderEvents.setMaxListeners(100)

export function publishOrdersChanged(action, orderId) {
  orderEvents.emit('changed', {
    action,
    orderId,
    occurredAt: new Date().toISOString(),
  })
}

export function subscribeToOrdersChanged(listener) {
  orderEvents.on('changed', listener)
  return () => orderEvents.off('changed', listener)
}
