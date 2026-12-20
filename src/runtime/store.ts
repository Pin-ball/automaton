export class Store<TState> {
  private state: TState
  private listeners = new Set<() => void>()

  constructor(initialState: TState) {
    this.state = initialState
  }

  subscribe = (listener: () => void) => {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  getState = () => this.state

  protected setState(state: TState) {
    this.state = state
    for (const listener of this.listeners) listener()
  }

  protected clearListeners() {
    this.listeners.clear()
  }
}
