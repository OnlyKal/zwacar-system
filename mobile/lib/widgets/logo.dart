import 'package:flutter/material.dart';

/// Logo officiel SengaCar (voiture + SENGACAR), images générées par `npm run brand` côté serveur.
///  - version claire (blanc + or) pour les fonds sombres (par défaut) ;
///  - version sombre (noir + or) pour les fonds clairs.
class SengaLogo extends StatelessWidget {
  final double height;
  final bool onDark;
  const SengaLogo({super.key, this.height = 36, this.onDark = true});

  @override
  Widget build(BuildContext context) => Image.asset(
    onDark ? 'assets/brand/logo-light.png' : 'assets/brand/logo-dark.png',
    height: height,
    fit: BoxFit.contain,
    semanticLabel: 'SengaCar',
    filterQuality: FilterQuality.high,
  );
}
