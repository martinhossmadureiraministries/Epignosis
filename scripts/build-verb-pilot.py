#!/usr/bin/env python3
"""Gera apenas células explicitamente autorizadas; nunca expande lemas/modos por defeito.

Fonte dos temas: greek-inflexion-eee 3.2.1 / morphgnt; ficheiro resultante sujeito
à licença dos dados de origem, CC BY-SA 3.0. Ver docs/PROTOTIPO_CONJUGADOR.md.
"""
import argparse
import json
import sys
import unicodedata
from importlib.metadata import version
from pathlib import Path

parser = argparse.ArgumentParser(description='Reproduz o recorte de verbos ou compara-o sem modificar o ficheiro.')
parser.add_argument('--check', action='store_true', help='Verifica o ficheiro existente sem o modificar.')
parser.add_argument('--allow-unsupported-python', action='store_true', help='Permite diagnóstico com Python inferior a 3.12; não é um ambiente suportado.')
args = parser.parse_args()
if sys.version_info < (3, 12) and not args.allow_unsupported_python:
    raise SystemExit('O motor requer Python >=3.12; para diagnóstico local pode usar --allow-unsupported-python.')
expected = {'greek-inflexion-eee': '3.2.1', 'greek-accentuation': '1.2.0', 'inflexion': '0.8.0', 'PyYAML': '6.0.4'}
for name, wanted in expected.items():
    if version(name) != wanted:
        raise SystemExit(f'{name}: esperada versão {wanted}, encontrada {version(name)}')
from greek_inflexion_eee import load_verb_lexicons

# Lista de inclusão explícita: paradigmas não incluídos não estão «proibidos».
# Em particular, gerar indiscriminadamente voz ativa para ἔρχομαι causa sobregeração.
PILOT = [
    ('G3089', 'λύω', ['PAI', 'IAI', 'AAI', 'PMI', 'IMI', 'API', 'AMI']),
    ('G25', 'ἀγαπάω', ['PAI', 'FAI', 'AAI']),
    ('G2983', 'λαμβάνω', ['PAI', 'AAI']),
    ('G1510', 'εἰμί', ['PAI', 'IAI', 'FMI']),
    ('G2064', 'ἔρχομαι', ['PMI', 'AAI']),
    ('G2192', 'ἔχω', ['PAI', 'IAI', 'FAI', 'AAI']),
    ('G4100', 'πιστεύω', ['PAI', 'FAI', 'AAI']),
    ('G3004', 'λέγω', ['PAI', 'IAI', 'FAI', 'AAI']),
    ('G4160', 'ποιέω', ['PAI', 'FAI', 'AAI']),
    ('G3306', 'μένω', ['PAI', 'FAI', 'AAI']),
    ('G1096', 'γίνομαι', ['PMI', 'AMI']),
]
PERSONS = ['1S', '2S', '3S', '1P', '2P', '3P']
generator = load_verb_lexicons('morphgnt')
verbs = []
for strongs, lemma, groups in PILOT:
    if lemma not in generator.known_lemmas():
        raise SystemExit(f'Lema em falta: {lemma}')
    paradigms = []
    for group in groups:
        cells = {}
        for person in PERSONS:
            key = f'{group}.{person}'
            # O motor exige tag explícita para a opção ν móvel no aoristo ativo 3s.
            tags = ['final-nu-aai.3s'] if key == 'AAI.3S' else None
            generated = generator.generate(lemma, key, tags=tags)
            forms = {}
            for form, details in generated.items():
                if '(' in form and '(ν)' not in form:
                    raise SystemExit(f'Variante não tratada: {lemma} {key} {form}')
                expansions = [form.replace('(ν)', ''), form.replace('(ν)', 'ν')] if '(ν)' in form else [form]
                origin = 'override' if all(d.get('override') == 'form' for d in details) else 'generated'
                for item in expansions:
                    item = unicodedata.normalize('NFC', item)
                    forms.setdefault(item, origin)
            cells[person] = [{'form': form, 'origin': forms[form]} for form in sorted(forms)]
        paradigms.append({'group': group, 'cells': cells})
    verbs.append({'strongs': strongs, 'lemma': lemma, 'paradigms': paradigms})
output = {
    'schemaVersion': 1,
    'source': {'engine': 'greek-inflexion-eee', 'version': '3.2.1', 'lexicon': 'morphgnt', 'status': 'em_revisao', 'dataLicense': 'CC-BY-SA-3.0', 'project': 'https://github.com/EEE-project/greek-inflexion-eee', 'wheelSha256': 'cb0007cfb59c994cf144962c6ac14a896dba7466411e27fbde9f9507dd852384'},
    'verbs': verbs,
}
path = Path(__file__).resolve().parents[1] / 'src/data/verb/conjugationPilot.json'
content = json.dumps(output, ensure_ascii=False, indent=2) + '\n'
if args.check:
    if not path.exists() or path.read_text(encoding='utf-8') != content:
        raise SystemExit(f'Divergência: {path} não corresponde ao resultado reproduzido.')
    print(f'OK: {path} reproduz exatamente o recorte de {len(verbs)} verbos.')
else:
    path.write_text(content, encoding='utf-8')
    print(f'{len(verbs)} verbos, {sum(len(v["paradigms"]) for v in verbs)} paradigmas -> {path}')
