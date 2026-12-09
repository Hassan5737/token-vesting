
-include .env

CONTRACT := src/TokenVesting.sol:TokenVesting
CHAIN := sepolia
CHAIN_ID := 11155111

# Deploy
deploy:
	forge create $(CONTRACT) \
		--account $(ACCOUNT) \
		--rpc-url $(RPC_URL) \
		--broadcast \
		--constructor-args \
		$(TOKEN_ADDRESS) \
		$(BENEFICIARY) \
		$(START_TIMESTAMP) \
		$(CLIFF_DURATION_MONTHS) \
		$(VESTING_DURATION_MONTHS) \
		$(TOTAL_AMOUNT)

# Constructor arguments encoded for verification
CONSTRUCTOR_ARGS = $$(cast abi-encode \
	'constructor(address,address,uint256,uint256,uint256,uint256)' \
	$(TOKEN_ADDRESS) \
	$(BENEFICIARY) \
	$(START_TIMESTAMP) \
	$(CLIFF_DURATION_MONTHS) \
	$(VESTING_DURATION_MONTHS) \
	$(TOTAL_AMOUNT))

# Etherscan verification
verify-etherscan:
	forge verify-contract $(CONTRACT_ADDRESS) $(CONTRACT) \
		--chain-id $(CHAIN_ID) \
		--etherscan-api-key $(ETHERSCAN_API_KEY) \
		--constructor-args "$(CONSTRUCTOR_ARGS)" \
		--watch

# Blockscout verification
verify-blockscout:
	forge verify-contract $(CONTRACT_ADDRESS) $(CONTRACT) \
		--chain-id $(CHAIN_ID) \
		--verifier blockscout \
		--verifier-url https://eth-sepolia.blockscout.com/api/ \
		--constructor-args "$(CONSTRUCTOR_ARGS)" \
		--watch

# Sourcify verification
verify-sourcify:
	forge verify-contract $(CONTRACT_ADDRESS) $(CONTRACT) \
		--chain-id $(CHAIN_ID) \
		--verifier sourcify \
		--constructor-args "$(CONSTRUCTOR_ARGS)" \
		--watch

# Run all verification providers
verify-all: verify-etherscan verify-blockscout verify-sourcify

# Check USDC
check-token:
	cast call $(TOKEN_ADDRESS) "name()(string)" --rpc-url $(RPC_URL)
	cast call $(TOKEN_ADDRESS) "symbol()(string)" --rpc-url $(RPC_URL)
	cast call $(TOKEN_ADDRESS) "decimals()(uint8)" --rpc-url $(RPC_URL)

# Check vesting configuration
check-vesting:
	cast call $(CONTRACT_ADDRESS) "token()(address)" --rpc-url $(RPC_URL)
	cast call $(CONTRACT_ADDRESS) "beneficiary()(address)" --rpc-url $(RPC_URL)
	cast call $(CONTRACT_ADDRESS) "start()(uint256)" --rpc-url $(RPC_URL)
	cast call $(CONTRACT_ADDRESS) "cliff()(uint256)" --rpc-url $(RPC_URL)
	cast call $(CONTRACT_ADDRESS) "duration()(uint256)" --rpc-url $(RPC_URL)
	cast call $(CONTRACT_ADDRESS) "totalAmount()(uint256)" --rpc-url $(RPC_URL)
	cast call $(CONTRACT_ADDRESS) "released()(uint256)" --rpc-url $(RPC_URL)
	cast call $(CONTRACT_ADDRESS) "vestedAmount()(uint256)" --rpc-url $(RPC_URL)
	cast call $(CONTRACT_ADDRESS) "releasableAmount()(uint256)" --rpc-url $(RPC_URL)

.PHONY: deploy verify-etherscan verify-blockscout verify-sourcify \
	verify-all check-token check-vesting
