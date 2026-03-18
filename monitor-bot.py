#!/usr/bin/env python3
"""
Monitor en tiempo real del Elite Bot
Visualiza progreso, métricas y estadísticas durante la ejecución
"""

import json
import time
import os
from datetime import datetime

class Colors:
    HEADER = '\033[95m'
    OKBLUE = '\033[94m'
    OKCYAN = '\033[96m'
    OKGREEN = '\033[92m'
    WARNING = '\033[93m'
    FAIL = '\033[91m'
    ENDC = '\033[0m'
    BOLD = '\033[1m'
    UNDERLINE = '\033[4m'

def clear_screen():
    os.system('cls' if os.name == 'nt' else 'clear')

def print_header():
    print(f"{Colors.BOLD}{Colors.OKCYAN}")
    print("╔══════════════════════════════════════════════════════════╗")
    print("║     PUMP.FUN ELITE BOT - MONITOR EN TIEMPO REAL         ║")
    print("╚══════════════════════════════════════════════════════════╝")
    print(f"{Colors.ENDC}\n")

def print_progress_bar(progress, width=40):
    filled = int(width * progress / 100)
    bar = '█' * filled + '░' * (width - filled)
    
    color = Colors.FAIL if progress < 30 else Colors.WARNING if progress < 70 else Colors.OKGREEN
    print(f"{color}[{bar}] {progress:.1f}%{Colors.ENDC}")

def print_phase(phase_name, status):
    emoji = {
        'pending': '⏳',
        'running': '🔄',
        'completed': '✅',
        'failed': '❌'
    }
    
    color = {
        'pending': Colors.WARNING,
        'running': Colors.OKCYAN,
        'completed': Colors.OKGREEN,
        'failed': Colors.FAIL
    }
    
    print(f"{color[status]}{emoji[status]} {phase_name}{Colors.ENDC}")

def format_sol(amount):
    return f"{amount:.4f} SOL"

def format_usd(amount):
    return f"${amount:.2f}"

def format_time(seconds):
    minutes = int(seconds // 60)
    secs = int(seconds % 60)
    return f"{minutes}m {secs}s"

def monitor_bot():
    clear_screen()
    print_header()
    
    # Simular datos (en producción, estos vendrían de un archivo o API)
    start_time = time.time()
    target_time = 45 * 60  # 45 minutos
    
    phases = [
        {'name': 'Distribución en Árbol', 'status': 'completed', 'progress': 100},
        {'name': 'Bundle Inicial (Bloque 0)', 'status': 'completed', 'progress': 100},
        {'name': 'Volumen Orgánico', 'status': 'running', 'progress': 65},
        {'name': 'Social Proof (IA)', 'status': 'running', 'progress': 60},
        {'name': 'Graduación', 'status': 'pending', 'progress': 0},
    ]
    
    iteration = 0
    
    while True:
        clear_screen()
        print_header()
        
        elapsed = time.time() - start_time + (iteration * 10)  # Simular tiempo
        progress = min((elapsed / target_time) * 100, 100)
        
        # Estado general
        print(f"{Colors.BOLD}📊 ESTADO GENERAL:{Colors.ENDC}")
        print(f"   Tiempo transcurrido: {format_time(elapsed)}")
        print(f"   Tiempo objetivo: {format_time(target_time)}")
        print(f"   Progreso global: ", end='')
        print_progress_bar(progress)
        print()
        
        # Fases
        print(f"{Colors.BOLD}🎯 FASES DE EJECUCIÓN:{Colors.ENDC}")
        for phase in phases:
            print_phase(phase['name'], phase['status'])
            if phase['status'] != 'pending':
                print(f"   Progreso: ", end='')
                print_progress_bar(phase['progress'], width=30)
        print()
        
        # Métricas en tiempo real
        print(f"{Colors.BOLD}📈 MÉTRICAS EN TIEMPO REAL:{Colors.ENDC}")
        print(f"   {Colors.OKGREEN}Transacciones ejecutadas:{Colors.ENDC} {19 + iteration}")
        print(f"   {Colors.OKGREEN}Volumen generado:{Colors.ENDC} {format_usd(15000 + iteration * 1000)}")
        print(f"   {Colors.OKGREEN}Comentarios publicados:{Colors.ENDC} {8 + iteration // 2}")
        print(f"   {Colors.OKGREEN}Progreso de curva:{Colors.ENDC} {min(45 + iteration * 2, 95)}%")
        print()
        
        # Red Solana
        tps = 2500 + (iteration * 50) % 1000
        congestion = 'BAJA' if tps < 2000 else 'MEDIA' if tps < 3000 else 'ALTA'
        congestion_color = Colors.OKGREEN if tps < 2000 else Colors.WARNING if tps < 3000 else Colors.FAIL
        
        print(f"{Colors.BOLD}🌐 RED SOLANA:{Colors.ENDC}")
        print(f"   TPS actual: {tps}")
        print(f"   Congestión: {congestion_color}{congestion}{Colors.ENDC}")
        print(f"   Tip Jito actual: {format_sol(0.001 + (iteration * 0.0001))}")
        print()
        
        # ROI Estimado
        roi = min(50 + iteration * 10, 250)
        roi_color = Colors.FAIL if roi < 100 else Colors.WARNING if roi < 200 else Colors.OKGREEN
        
        print(f"{Colors.BOLD}💰 PROYECCIÓN FINANCIERA:{Colors.ENDC}")
        print(f"   Inversión: {format_sol(9.5)}")
        print(f"   ROI estimado: {roi_color}{roi}%{Colors.ENDC}")
        print(f"   Ganancia proyectada: {format_sol(9.5 * roi / 100)}")
        print()
        
        # Próximo checkpoint
        print(f"{Colors.BOLD}⏰ PRÓXIMO CHECKPOINT:{Colors.ENDC}")
        next_check = 10 - (int(elapsed) % 10)
        print(f"   En {next_check} segundos...")
        print()
        
        print(f"{Colors.WARNING}Presiona Ctrl+C para detener el monitor{Colors.ENDC}")
        
        # Actualizar cada segundo
        time.sleep(1)
        iteration += 1
        
        # Simular progreso de fases
        if iteration > 10 and phases[2]['status'] == 'running':
            phases[2]['progress'] = min(phases[2]['progress'] + 2, 100)
            phases[3]['progress'] = min(phases[3]['progress'] + 2, 100)
        
        if iteration > 25:
            if phases[2]['progress'] >= 100:
                phases[2]['status'] = 'completed'
            if phases[3]['progress'] >= 100:
                phases[3]['status'] = 'completed'
            phases[4]['status'] = 'running'
            phases[4]['progress'] = min(phases[4]['progress'] + 3, 100)
        
        if iteration > 35 and phases[4]['progress'] >= 100:
            phases[4]['status'] = 'completed'
            clear_screen()
            print_header()
            print(f"{Colors.OKGREEN}{Colors.BOLD}")
            print("╔══════════════════════════════════════════════════════════╗")
            print("║              🎉 TOKEN GRADUADO EXITOSAMENTE              ║")
            print("╚══════════════════════════════════════════════════════════╝")
            print(f"{Colors.ENDC}\n")
            print(f"   Tiempo total: {format_time(elapsed)}")
            print(f"   ROI final: {Colors.OKGREEN}{roi}%{Colors.ENDC}")
            print(f"   Ganancia: {Colors.OKGREEN}{format_sol(9.5 * roi / 100)}{Colors.ENDC}")
            print(f"\n   Revisa el reporte completo en results/\n")
            break

if __name__ == "__main__":
    try:
        print("Iniciando monitor del Elite Bot...")
        print("(Esto es una simulación - en producción mostraría datos reales)")
        time.sleep(2)
        monitor_bot()
    except KeyboardInterrupt:
        print(f"\n\n{Colors.WARNING}Monitor detenido por el usuario{Colors.ENDC}\n")
