.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara1029 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara1029 demo

grafico:
	./bin/ara1029 grafico assets/grafico.svg

serve:
	./bin/ara1029 serve

assets:
	python3 tools/make_assets.py

check: test
	./bin/ara1029 grafico /tmp/grafico-1029.svg
	diff assets/grafico.svg /tmp/grafico-1029.svg
	./bin/ara1029 demo > /dev/null
	./bin/ara1029 simular exemplo/cenarios-exemplo.json > /dev/null

clean:
	rm -rf node_modules dist
