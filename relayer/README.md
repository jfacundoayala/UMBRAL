# UMBRAL's relayer

[OpenZeppelin Relayer](https://github.com/OpenZeppelin/openzeppelin-relayer) v1.10.0 with the [Channels plugin](https://docs.openzeppelin.com/relayer/plugins/channels) ("Stellar Channels"), run and funded by UMBRAL. It sends the actions of the people who sign in with their fingerprint or face, and UMBRAL's account pays the network fee. The visitor needs no XLM.

```
phone  →  relayer-passkeys (server function)  →  this relayer  →  Stellar
          checks the action and the limits       simulates, signs,
                                                 pays and confirms
```

Only the server function talks to it. The limits per connection, per account and per day live there, and this relayer adds its own daily ceiling of 300 XLM.

## Accounts

| Account | What it does |
|---|---|
| `channels-fund` | Pays every fee |
| `channel-001` to `channel-005` | Send the transactions, so five people can act at the same moment |

Seals are numbered one after another, so two seals cannot go out in the same instant. The relayer sends them in a row from one account and whoever finds it taken waits for their turn.

## Start it on testnet

It needs Docker with 2 GB of memory and Node 22 or later. Run everything from this folder.

```sh
docker compose build
# Creates the six accounts, encrypted, in config/keys, and their passwords in .env. Git ignores both.
docker run --rm --user root -v "$PWD:/out" --entrypoint node umbral-oz-relayer /out/scripts/create-keys.cjs
chmod -R a+rX config

docker compose up -d
node --env-file=.env scripts/start-accounts.mjs   # test XLM for the six accounts
docker compose restart relayer                    # it reads its accounts when it starts
node --env-file=.env scripts/start-accounts.mjs   # turns on the five sending accounts
```

## Connect it to the web

The relayer listens only on its own machine. An HTTPS address in front of it makes it reachable for the server function. This folder brings one with [ngrok](https://ngrok.com), which needs no open ports and lets through only the address the web uses ([ngrok.yaml](ngrok.yaml)). Write `NGROK_AUTHTOKEN=...` in `ngrok.env`, which Git ignores, and start everything with:

```sh
docker compose -f compose.yaml -f compose.ngrok.yaml up -d
```

The server function needs two secrets:

| Secret of `relayer-passkeys` | Value |
|---|---|
| `CHANNELS_URL` | `https://<your address>/api/v1/plugins/channels/call` |
| `CHANNELS_API_KEY` | The `API_KEY` of `.env` |

If the relayer is off, ngrok says that the request never got there and the function sends the action from UMBRAL's own accounts, with the same limits, so the visit goes on. When there is a chance that the relayer did get it, the action is not sent again and it is checked on the network. Removing `CHANNELS_API_KEY` sends everything through the function's own accounts.

## Proof on testnet

The four actions of a visit, sent by this relayer on 21 Dec 2026, are in [transactions.md](../docs/transactions.md#openzeppelin-relayer-with-channels-21-dec-2026).
