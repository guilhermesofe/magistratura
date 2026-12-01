# Outono: base larga + cromo por cima, nas duas vistas; buracos; medalhões de Abril e Maio
cd /c/Users/guilh/magistratura
DBG=1 PYTHONIOENCODING=utf-8 python ferramentas/galeria/pinturas_compor.py outono outono_c outono_larga outono_b outono_bc outono_blarga >/dev/null
python -I ferramentas/galeria/outono_buracos.py
C=public/modelos/obras/pavilhao-2/cornija; W=acervo/galerias/constitucional/trabalho
python -I ferramentas/galeria/medalhao_colocar.py $W/comp-outono_b.jpg "$C/Medalhão_abril_Galeria_de_Apolo_Arbant-Louis.jpg" 1295 1443 1795 1943 >/dev/null
python -I ferramentas/galeria/medalhao_colocar.py $W/comp-outono.jpg "$C/Medalhão_maio_Galeria_de_Apolo_Gervaise_Jacques.jpg" 1204 1476 1704 1976 >/dev/null
python -I ferramentas/galeria/outono_aguia.py >/dev/null
python -I ferramentas/galeria/outono_faixas.py
python -I ferramentas/galeria/outono_pescoco.py
