#   make         the page: site/index.html, and the same page to download
#   make test    makes a titled copy of every ROM in rom/ and plays each beside its original
#   make serve   look at the page at http://localhost:8600
#
# You need dasm, Node and, for `npm ci`, the internet once. There are no ROMs here: put your
# own in rom/, which git ignores.

all: site/index.html

node_modules: package.json package-lock.json
	npm ci
	touch node_modules

build/part.json: src/title.asm tools/part.mjs
	mkdir -p build
	node tools/part.mjs

site/index.html: build/part.json node_modules page/page.html $(wildcard src/*) $(wildcard docs/results.html)
	node src/build.mjs

build/lib.mjs: $(wildcard src/*.js) node_modules
	mkdir -p build
	tools/rig.sh test-entry.js build/lib.mjs

test: all build/lib.mjs
	node tools/test-help.mjs
	node tools/test.mjs rom
	node tools/test-page.mjs

serve: all
	python3 -m http.server 8600 -d site

.PHONY: all test serve
