"""The backend that reads and writes the Obsidian vault directly."""

from uros_ai.backend import (
    AddAccountArgs,
    AddSubscriptionArgs,
    AddTransactionArgs,
    AddTransferArgs,
    DeleteTransactionArgs,
    DeleteTransferArgs,
    FinanceSummaryArgs,
    ListAccountsArgs,
    ListSubscriptionsArgs,
    ListTransactionsArgs,
    ListTransfersArgs,
    RecordSubscriptionPaymentArgs,
    UpdateAccountArgs,
    UpdateSubscriptionArgs,
    UpdateTransactionArgs,
)
from uros_ai.vault_backend.context import Ctx
from uros_ai.vault_backend.finance import service, subscriptions, transfers
from uros_ai.vault_backend.results import to_json


class VaultBackend:
    """FinanceBackend over vault files. It satisfies the protocol by shape; it does not inherit from it."""

    def __init__(self, ctx: Ctx) -> None:
        self.ctx = ctx

    async def add_account(self, args: AddAccountArgs) -> object:
        return to_json(await service.add_account(self.ctx, args))

    async def list_accounts(self, args: ListAccountsArgs) -> object:
        return to_json(await service.list_accounts(self.ctx, args))

    async def update_account(self, args: UpdateAccountArgs) -> object:
        return to_json(await service.update_account(self.ctx, args))

    async def add_transaction(self, args: AddTransactionArgs) -> object:
        return to_json(await service.add_transaction(self.ctx, args))

    async def update_transaction(self, args: UpdateTransactionArgs) -> object:
        return to_json(await service.update_transaction(self.ctx, args))

    async def delete_transaction(self, args: DeleteTransactionArgs) -> object:
        return to_json(await service.delete_transaction(self.ctx, args.path))

    async def list_transactions(self, args: ListTransactionsArgs) -> object:
        return to_json(await service.list_transactions(self.ctx, args))

    async def finance_summary(self, args: FinanceSummaryArgs) -> object:
        return to_json(await service.finance_summary(self.ctx, args))

    async def add_transfer(self, args: AddTransferArgs) -> object:
        return to_json(await transfers.add_transfer(self.ctx, args))

    async def list_transfers(self, args: ListTransfersArgs) -> object:
        return to_json(await transfers.list_transfers(self.ctx, args))

    async def delete_transfer(self, args: DeleteTransferArgs) -> object:
        return to_json(await transfers.delete_transfer(self.ctx, args.path))

    async def add_subscription(self, args: AddSubscriptionArgs) -> object:
        return to_json(await subscriptions.add_subscription(self.ctx, args))

    async def update_subscription(self, args: UpdateSubscriptionArgs) -> object:
        return to_json(await subscriptions.update_subscription(self.ctx, args))

    async def list_subscriptions(self, args: ListSubscriptionsArgs) -> object:
        return to_json(await subscriptions.list_subscriptions(self.ctx, args))

    async def record_subscription_payment(self, args: RecordSubscriptionPaymentArgs) -> object:
        return to_json(await subscriptions.record_subscription_payment(self.ctx, args))
