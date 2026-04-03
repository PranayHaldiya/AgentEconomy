import { EventEmitter } from "events";
import { EconomyEvent } from "./types";

class EconomyEventBus extends EventEmitter {
  private events: EconomyEvent[] = [];

  emit(event: string, data: EconomyEvent): boolean {
    this.events.push(data);
    return super.emit(event, data);
  }

  getHistory(): EconomyEvent[] {
    return [...this.events];
  }

  getTransactions(): EconomyEvent[] {
    return this.events.filter((e) => e.type === "transaction");
  }

  getPolicyViolations(): EconomyEvent[] {
    return this.events.filter((e) => e.type === "policy_violation");
  }

  clear(): void {
    this.events = [];
  }
}

// Singleton shared across all agents in the same process
export const economyBus = new EconomyEventBus();
