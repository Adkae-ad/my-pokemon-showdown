FROM node:22-slim

RUN apt-get update && apt-get install -y --no-install-recommends git ca-certificates \
	&& rm -rf /var/lib/apt/lists/*

# ใช้ Pokémon Showdown เวอร์ชันที่ทดสอบแล้ว (5 ธ.ค. 2026)
ARG PS_COMMIT=7aa073fb2e466ad984fa24619312f87e42543a46
RUN git init /app && cd /app \
	&& git remote add origin https://github.com/smogon/pokemon-showdown.git \
	&& git fetch --depth 1 origin ${PS_COMMIT} && git checkout FETCH_HEAD

WORKDIR /app
RUN npm install --no-audit --no-fund

COPY custom-formats.ts config/custom-formats.ts
COPY config.js config/config.js
COPY mods/gen9randompick data/mods/gen9randompick
COPY random-battles/gen9randompick data/random-battles/gen9randompick
# เอาโหมดอื่นของ Showdown ออกทั้งหมด เหลือแค่โหมดของเรา (custom-formats.ts)
RUN echo "export const Formats: import('../sim/dex-formats').FormatList = [];" > config/formats.ts
RUN node build

ENV PORT=8000
EXPOSE 8000
CMD ["node", "pokemon-showdown", "start", "--skip-build"]
