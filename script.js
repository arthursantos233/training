// Configuração inicial dos dados
const trainingPlan = {
    "Segunda": { type: "A", muscles: "Peito + Tríceps + Ombro", completed: false },
    "Terça": { type: "B", muscles: "Costas + Bíceps", completed: false },
    "Quarta": { type: "C", muscles: "Pernas + Abdômen", completed: false },
    "Quinta": { type: "A", muscles: "Peito + Tríceps + Ombro (cargas maiores)", completed: false },
    "Sexta": { type: "B", muscles: "Costas + Bíceps", completed: false },
    "Sábado": { type: "Descanso", muscles: "Descanso", completed: false },
    "Domingo": { type: "Descanso", muscles: "Descanso", completed: false }
};

const trainingDetails = {
    "A": {
        name: "Treino A",
        description: "Peito + Tríceps + Ombro",
        exercises: [
            { name: "Supino reto", sets: "4x 6–10" },
            { name: "Supino inclinado", sets: "3x 6–10" },
            { name: "Crucifixo na máquina ou halter", sets: "3x 10–12" },
            { name: "Desenvolvimento militar", sets: "4x 6–10" },
            { name: "Elevação lateral", sets: "3x 10–12" },
            { name: "Tríceps corda", sets: "3x 8–12" },
            { name: "Tríceps banco", sets: "3x 8–12" }
        ]
    },
    "B": {
        name: "Treino B",
        description: "Costas + Bíceps",
        exercises: [
            { name: "Puxada na barra / lat pulldown", sets: "4x 6–10" },
            { name: "Remada curvada ou máquina", sets: "4x 6–10" },
            { name: "Remada baixa", sets: "3x 8–12" },
            { name: "Encolhimento (trapézio)", sets: "3x 10–12" },
            { name: "Rosca direta", sets: "3x 8–12" },
            { name: "Rosca alternada", sets: "3x 8–12" }
        ]
    },
    "C": {
        name: "Treino C",
        description: "Pernas + Abdômen",
        exercises: [
            { name: "Agachamento livre", sets: "4x 6–10" },
            { name: "Leg press", sets: "4x 10–12" },
            { name: "Mesa flexora", sets: "3x 10–12" },
            { name: "Elevação de panturrilha", sets: "4x 12–15" },
            { name: "Abdominal infra + prancha", sets: "3 séries cada" }
        ]
    }
};

// Dados de progresso (simulando armazenamento local)
let progressData = JSON.parse(localStorage.getItem('daytraining_progress')) || {
    completedDays: [],
    currentStreak: 0,
    lastCompletedDate: null,
    trainingWeights: {}
};

// Calendário
let currentDate = new Date();
let currentMonth = currentDate.getMonth();
let currentYear = currentDate.getFullYear();

// Elementos DOM
let weekDaysContainer, calendarDaysContainer, currentMonthElement, currentWeekElement;
let resetWeekButton, prevMonthButton, nextMonthButton;

// Inicialização quando o DOM estiver carregado
document.addEventListener('DOMContentLoaded', function() {
    // Verificar se estamos na página principal ou de treinos
    if (document.querySelector('.week-days')) {
        initializeMainPage();
    } else if (document.querySelector('.training-options')) {
        initializeTrainingPage();
    }
});

// Funções para a página principal
function initializeMainPage() {
    // Obter elementos DOM
    weekDaysContainer = document.querySelector('.week-days');
    calendarDaysContainer = document.getElementById('calendar-days');
    currentMonthElement = document.getElementById('current-month');
    currentWeekElement = document.getElementById('current-week');
    resetWeekButton = document.getElementById('reset-week');
    prevMonthButton = document.getElementById('prev-month');
    nextMonthButton = document.getElementById('next-month');
    
    // Carregar dados salvos
    loadSavedProgress();
    
    // Configurar eventos
    if (resetWeekButton) resetWeekButton.addEventListener('click', resetWeek);
    if (prevMonthButton) prevMonthButton.addEventListener('click', showPreviousMonth);
    if (nextMonthButton) nextMonthButton.addEventListener('click', showNextMonth);
    
    // Renderizar componentes
    renderWeekDays();
    renderCalendar();
    updateStats();
    renderNextTrainings();
    
    // Atualizar informações da semana
    updateWeekInfo();
}

// Funções para a página de treinos
function initializeTrainingPage() {
    const trainingOptions = document.querySelectorAll('.training-option-btn');
    
    trainingOptions.forEach(option => {
        option.addEventListener('click', function() {
            // Remover classe active de todos
            trainingOptions.forEach(opt => opt.classList.remove('active'));
            // Adicionar classe active ao selecionado
            this.classList.add('active');
            
            // Mostrar treino correspondente
            const trainingType = this.getAttribute('data-training');
            showTrainingDetails(trainingType);
        });
    });
    
    // Configurar botões de salvar e reset
    setupTrainingButtons();
    
    // Carregar dados salvos dos pesos
    loadTrainingWeights();
}

// Renderizar os dias da semana
function renderWeekDays() {
    weekDaysContainer.innerHTML = '';
    
    Object.entries(trainingPlan).forEach(([day, data]) => {
        const dayCard = document.createElement('div');
        dayCard.className = `day-card ${data.completed ? 'completed' : ''}`;
        dayCard.dataset.day = day;
        
        // Determinar classe de cor baseada no tipo de treino
        let trainingClass = '';
        switch(data.type) {
            case 'A': trainingClass = 'treino-a-bg'; break;
            case 'B': trainingClass = 'treino-b-bg'; break;
            case 'C': trainingClass = 'treino-c-bg'; break;
            default: trainingClass = 'descanso-bg';
        }
        
        dayCard.innerHTML = `
            <div class="day-name">${day}</div>
            <div class="day-training ${trainingClass}">${data.type === 'Descanso' ? 'Descanso' : `Treino ${data.type}`}</div>
            <div class="day-muscles">${data.muscles}</div>
        `;
        
        // Adicionar evento de clique
        dayCard.addEventListener('click', () => toggleDayCompletion(day));
        
        weekDaysContainer.appendChild(dayCard);
    });
}

// Alternar conclusão do dia
function toggleDayCompletion(day) {
    // Não marcar dias de descanso como concluídos
    if (trainingPlan[day].type === 'Descanso') return;
    
    trainingPlan[day].completed = !trainingPlan[day].completed;
    
    // Atualizar dados de progresso
    const today = new Date().toDateString();
    if (trainingPlan[day].completed) {
        if (!progressData.completedDays.includes(today)) {
            progressData.completedDays.push(today);
            updateStreak();
        }
    } else {
        const index = progressData.completedDays.indexOf(today);
        if (index > -1) {
            progressData.completedDays.splice(index, 1);
            updateStreak();
        }
    }
    
    // Salvar no localStorage
    saveProgress();
    
    // Re-renderizar
    renderWeekDays();
    updateStats();
    
    // Atualizar calendário
    updateCalendarForToday();
}

// Atualizar streak (sequência de dias consecutivos)
function updateStreak() {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    const todayStr = today.toDateString();
    const yesterdayStr = yesterday.toDateString();
    
    if (progressData.completedDays.includes(todayStr)) {
        if (progressData.completedDays.includes(yesterdayStr)) {
            progressData.currentStreak++;
        } else {
            progressData.currentStreak = 1;
        }
        progressData.lastCompletedDate = todayStr;
    } else {
        // Se não completou hoje, verificar se completou ontem
        if (!progressData.completedDays.includes(yesterdayStr)) {
            progressData.currentStreak = 0;
        }
    }
}

// Renderizar calendário
function renderCalendar() {
    // Atualizar cabeçalho do mês
    currentMonthElement.textContent = `${getMonthName(currentMonth)} ${currentYear}`;
    
    // Limpar calendário
    calendarDaysContainer.innerHTML = '';
    
    // Obter primeiro dia do mês
    const firstDay = new Date(currentYear, currentMonth, 1);
    const startingDay = firstDay.getDay(); // 0 = Domingo, 1 = Segunda, etc.
    
    // Obter último dia do mês
    const lastDay = new Date(currentYear, currentMonth + 1, 0);
    const totalDays = lastDay.getDate();
    
    // Dias do mês anterior
    const prevMonthLastDay = new Date(currentYear, currentMonth, 0).getDate();
    
    // Adicionar dias do mês anterior
    for (let i = startingDay - 1; i >= 0; i--) {
        const day = document.createElement('div');
        day.className = 'calendar-day other-month';
        day.textContent = prevMonthLastDay - i;
        calendarDaysContainer.appendChild(day);
    }
    
    // Adicionar dias do mês atual
    const today = new Date();
    const isCurrentMonth = today.getMonth() === currentMonth && today.getFullYear() === currentYear;
    
    for (let i = 1; i <= totalDays; i++) {
        const day = document.createElement('div');
        day.className = 'calendar-day';
        day.textContent = i;
        
        // Verificar se é hoje
        if (isCurrentMonth && i === today.getDate()) {
            day.classList.add('today');
        }
        
        // Verificar se tem treino neste dia
        const dayOfWeek = new Date(currentYear, currentMonth, i).getDay();
        const dayName = getDayNameFromIndex(dayOfWeek);
        
        if (trainingPlan[dayName] && trainingPlan[dayName].type !== 'Descanso') {
            day.classList.add('has-training', `treino-${trainingPlan[dayName].type.toLowerCase()}`);
        }
        
        // Verificar se o dia foi concluído
        const dateStr = new Date(currentYear, currentMonth, i).toDateString();
        if (progressData.completedDays.includes(dateStr)) {
            day.classList.add('completed-day');
        }
        
        // Adicionar evento de clique
        day.addEventListener('click', () => {
            // Aqui poderia implementar funcionalidade para ver detalhes do dia
            console.log(`Clicou no dia ${i}/${currentMonth + 1}/${currentYear}`);
        });
        
        calendarDaysContainer.appendChild(day);
    }
    
    // Calcular dias restantes para completar a grade (42 células no total)
    const totalCells = 42; // 6 semanas * 7 dias
    const cellsUsed = startingDay + totalDays;
    const remainingCells = totalCells - cellsUsed;
    
    // Adicionar dias do próximo mês
    for (let i = 1; i <= remainingCells; i++) {
        const day = document.createElement('div');
        day.className = 'calendar-day other-month';
        day.textContent = i;
        calendarDaysContainer.appendChild(day);
    }
}

// Obter nome do mês
function getMonthName(monthIndex) {
    const months = [
        'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
        'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
    ];
    return months[monthIndex];
}

// Obter nome do dia a partir do índice (0 = Domingo, 1 = Segunda, etc.)
function getDayNameFromIndex(dayIndex) {
    const days = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
    return days[dayIndex];
}

// Mostrar mês anterior
function showPreviousMonth() {
    currentMonth--;
    if (currentMonth < 0) {
        currentMonth = 11;
        currentYear--;
    }
    renderCalendar();
}

// Mostrar próximo mês
function showNextMonth() {
    currentMonth++;
    if (currentMonth > 11) {
        currentMonth = 0;
        currentYear++;
    }
    renderCalendar();
}

// Atualizar informações da semana
function updateWeekInfo() {
    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay() + 1); // Segunda-feira
    
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6); // Domingo
    
    const formatDate = (date) => {
        return `${date.getDate().toString().padStart(2, '0')}/${(date.getMonth() + 1).toString().padStart(2, '0')}`;
    };
    
    currentWeekElement.textContent = `Semana: ${formatDate(startOfWeek)} a ${formatDate(endOfWeek)}`;
}

// Atualizar estatísticas
function updateStats() {
    // Contar dias concluídos
    const completedCount = Object.values(trainingPlan).filter(day => day.completed).length;
    document.getElementById('completed-count').textContent = completedCount;
    
    // Contar dias restantes (excluindo descanso)
    const remainingCount = Object.values(trainingPlan).filter(day => day.type !== 'Descanso' && !day.completed).length;
    document.getElementById('remaining-count').textContent = remainingCount;
    
    // Calcular taxa de conclusão
    const totalTrainings = Object.values(trainingPlan).filter(day => day.type !== 'Descanso').length;
    const successRate = totalTrainings > 0 ? Math.round((completedCount / totalTrainings) * 100) : 0;
    document.getElementById('success-rate').textContent = `${successRate}%`;
    
    // Streak atual
    document.getElementById('current-streak').textContent = progressData.currentStreak;
}

// Renderizar próximos treinos
function renderNextTrainings() {
    const nextTrainingsList = document.querySelector('.next-trainings-list');
    if (!nextTrainingsList) return;
    
    nextTrainingsList.innerHTML = '';
    
    const today = new Date();
    const todayDayIndex = today.getDay(); // 0 = Domingo, 1 = Segunda, etc.
    
    // Mapear índice do dia para nome
    const dayIndexToName = {
        0: 'Domingo', 1: 'Segunda', 2: 'Terça', 3: 'Quarta',
        4: 'Quinta', 5: 'Sexta', 6: 'Sábado'
    };
    
    // Encontrar próximos treinos não concluídos
    let foundCount = 0;
    
    for (let i = 0; i < 7 && foundCount < 3; i++) {
        const dayIndex = (todayDayIndex + i) % 7;
        const dayName = dayIndexToName[dayIndex];
        const dayData = trainingPlan[dayName];
        
        if (dayData.type !== 'Descanso' && !dayData.completed) {
            const trainingDate = new Date(today);
            trainingDate.setDate(today.getDate() + i);
            
            const trainingItem = document.createElement('div');
            trainingItem.className = 'next-training-item';
            
            // Determinar classe de cor
            let trainingClass = '';
            switch(dayData.type) {
                case 'A': trainingClass = 'treino-a-bg'; break;
                case 'B': trainingClass = 'treino-bg'; break;
                case 'C': trainingClass = 'treino-c-bg'; break;
            }
            
            trainingItem.innerHTML = `
                <div class="training-date">
                    ${trainingDate.getDate().toString().padStart(2, '0')}/${(trainingDate.getMonth() + 1).toString().padStart(2, '0')}
                </div>
                <div class="training-type ${trainingClass}">Treino ${dayData.type}</div>
                <div class="training-muscles">${dayData.muscles}</div>
            `;
            
            nextTrainingsList.appendChild(trainingItem);
            foundCount++;
        }
    }
    
    // Se não encontrou treinos futuros, mostrar mensagem
    if (foundCount === 0) {
        const message = document.createElement('div');
        message.className = 'next-training-item';
        message.innerHTML = `
            <div class="training-date">-</div>
            <div class="training-muscles">Todos os treinos da semana foram concluídos!</div>
        `;
        nextTrainingsList.appendChild(message);
    }
}

// Reiniciar semana
function resetWeek() {
    if (confirm('Tem certeza que deseja reiniciar a semana? Todos os treinos marcados como concluídos serão desmarcados.')) {
        // Resetar todos os dias
        Object.keys(trainingPlan).forEach(day => {
            trainingPlan[day].completed = false;
        });
        
        // Limpar dados de progresso
        progressData.completedDays = [];
        progressData.currentStreak = 0;
        progressData.lastCompletedDate = null;
        
        // Salvar no localStorage
        saveProgress();
        
        // Re-renderizar
        renderWeekDays();
        updateStats();
        renderNextTrainings();
        updateCalendarForToday();
        
        // Mostrar mensagem de sucesso
        showNotification('Semana reiniciada com sucesso!', 'success');
    }
}

// Atualizar calendário para o dia atual
function updateCalendarForToday() {
    const today = new Date();
    if (today.getMonth() === currentMonth && today.getFullYear() === currentYear) {
        renderCalendar();
    }
}

// Mostrar detalhes do treino (página de treinos)
function showTrainingDetails(trainingType) {
    // Esconder todos os detalhes de treino
    document.querySelectorAll('.training-details').forEach(el => {
        el.classList.add('hidden');
    });
    
    // Mostrar treino selecionado
    const selectedTraining = document.getElementById(`training-${trainingType}`);
    if (selectedTraining) {
        selectedTraining.classList.remove('hidden');
    }
}

// Configurar botões da página de treinos
function setupTrainingButtons() {
    // Botões de salvar
    document.getElementById('save-training-a')?.addEventListener('click', () => saveTrainingProgress('A'));
    document.getElementById('save-training-b')?.addEventListener('click', () => saveTrainingProgress('B'));
    document.getElementById('save-training-c')?.addEventListener('click', () => saveTrainingProgress('C'));
    
    // Botões de reset
    document.getElementById('reset-training-a')?.addEventListener('click', () => resetTraining('A'));
    document.getElementById('reset-training-b')?.addEventListener('click', () => resetTraining('B'));
    document.getElementById('reset-training-c')?.addEventListener('click', () => resetTraining('C'));
}

// Salvar progresso do treino
function saveTrainingProgress(trainingType) {
    const trainingElement = document.getElementById(`training-${trainingType.toLowerCase()}`);
    if (!trainingElement) return;
    
    // Coletar pesos
    const weightInputs = trainingElement.querySelectorAll('.weight-input');
    const checkboxes = trainingElement.querySelectorAll('.exercise-checkbox');
    
    const weights = {};
    let allChecked = true;
    
    weightInputs.forEach((input, index) => {
        const exerciseName = input.closest('tr').querySelector('td:first-child').textContent;
        weights[exerciseName] = input.value;
        
        // Verificar se todos os exercícios foram marcados
        if (!checkboxes[index].checked) {
            allChecked = false;
        }
    });
    
    // Salvar pesos no progressData
    if (!progressData.trainingWeights) progressData.trainingWeights = {};
    progressData.trainingWeights[trainingType] = weights;
    
    // Salvar no localStorage
    localStorage.setItem('daytraining_progress', JSON.stringify(progressData));
    
    // Marcar treino como concluído se todos os exercícios foram marcados
    if (allChecked) {
        // Encontrar o dia correspondente ao treino
        const today = new Date();
        const dayIndex = today.getDay();
        const dayNames = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
        const todayName = dayNames[dayIndex];
        
        if (trainingPlan[todayName] && trainingPlan[todayName].type === trainingType) {
            trainingPlan[todayName].completed = true;
            saveProgress();
            
            // Atualizar a página principal se estiver aberta
            if (window.opener) {
                window.opener.updateTrainingStatus();
            }
        }
    }
    
    // Mostrar notificação
    showNotification(`Progresso do Treino ${trainingType} salvo!`, 'success');
}

// Resetar treino
function resetTraining(trainingType) {
    if (confirm(`Tem certeza que deseja reiniciar o Treino ${trainingType}? Todos os pesos e marcas serão limpos.`)) {
        const trainingElement = document.getElementById(`training-${trainingType.toLowerCase()}`);
        if (!trainingElement) return;
        
        // Limpar inputs
        trainingElement.querySelectorAll('.weight-input').forEach(input => {
            input.value = '';
        });
        
        // Desmarcar checkboxes
        trainingElement.querySelectorAll('.exercise-checkbox').forEach(checkbox => {
            checkbox.checked = false;
        });
        
        // Limpar textarea de notas
        const textarea = trainingElement.querySelector('textarea');
        if (textarea) textarea.value = '';
        
        // Remover pesos salvos
        if (progressData.trainingWeights && progressData.trainingWeights[trainingType]) {
            delete progressData.trainingWeights[trainingType];
            localStorage.setItem('daytraining_progress', JSON.stringify(progressData));
        }
        
        showNotification(`Treino ${trainingType} reiniciado!`, 'info');
    }
}

// Carregar pesos salvos
function loadTrainingWeights() {
    if (!progressData.trainingWeights) return;
    
    Object.keys(progressData.trainingWeights).forEach(trainingType => {
        const trainingElement = document.getElementById(`training-${trainingType.toLowerCase()}`);
        if (!trainingElement) return;
        
        const weights = progressData.trainingWeights[trainingType];
        const rows = trainingElement.querySelectorAll('tbody tr');
        
        rows.forEach(row => {
            const exerciseName = row.querySelector('td:first-child').textContent;
            const weightInput = row.querySelector('.weight-input');
            
            if (weights[exerciseName] && weightInput) {
                weightInput.value = weights[exerciseName];
            }
        });
    });
}

// Carregar progresso salvo
function loadSavedProgress() {
    // Verificar se há dados salvos para os dias da semana
    const savedProgress = JSON.parse(localStorage.getItem('daytraining_week_progress'));
    if (savedProgress) {
        Object.keys(savedProgress).forEach(day => {
            if (trainingPlan[day]) {
                trainingPlan[day].completed = savedProgress[day];
            }
        });
    }
}

// Salvar progresso
function saveProgress() {
    // Salvar progresso da semana
    const weekProgress = {};
    Object.keys(trainingPlan).forEach(day => {
        weekProgress[day] = trainingPlan[day].completed;
    });
    localStorage.setItem('daytraining_week_progress', JSON.stringify(weekProgress));
    
    // Salvar dados de progresso geral
    localStorage.setItem('daytraining_progress', JSON.stringify(progressData));
}

// Mostrar notificação
function showNotification(message, type = 'info') {
    // Criar elemento de notificação
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    // Estilos da notificação
    notification.style.position = 'fixed';
    notification.style.top = '20px';
    notification.style.right = '20px';
    notification.style.padding = '15px 20px';
    notification.style.borderRadius = '8px';
    notification.style.color = 'white';
    notification.style.fontWeight = '500';
    notification.style.zIndex = '1000';
    notification.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.15)';
    notification.style.animation = 'slideIn 0.3s ease';
    
    // Cor baseada no tipo
    switch(type) {
        case 'success':
            notification.style.backgroundColor = '#10a37f';
            break;
        case 'warning':
            notification.style.backgroundColor = '#f59e0b';
            break;
        case 'error':
            notification.style.backgroundColor = '#ef4444';
            break;
        default:
            notification.style.backgroundColor = '#3b82f6';
    }
    
    // Adicionar ao documento
    document.body.appendChild(notification);
    
    // Remover após 3 segundos
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

// Adicionar estilos de animação para notificações
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
    
    .hidden {
        display: none !important;
    }
`;
document.head.appendChild(style);

// Para a página de treinos, adicionar estilos extras
if (document.querySelector('.training-options')) {
    const trainingStyles = document.createElement('style');
    trainingStyles.textContent = `
        .training-detail-container {
            display: flex;
            flex-direction: column;
            gap: 2rem;
        }
        
        .training-options {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 1rem;
        }
        
        .training-option-btn {
            background-color: var(--card-bg);
            border: 2px solid var(--border-color);
            border-radius: 10px;
            padding: 1.5rem;
            text-align: center;
            cursor: pointer;
            transition: var(--transition);
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 0.75rem;
        }
        
        .training-option-btn:hover {
            transform: translateY(-5px);
            border-color: var(--primary-color);
        }
        
        .training-option-btn.active {
            border-color: var(--primary-color);
            background-color: rgba(16, 163, 127, 0.1);
        }
        
        .training-option-btn h3 {
            font-size: 1.3rem;
            font-weight: 600;
        }
        
        .training-option-btn p {
            color: var(--text-secondary);
            font-size: 0.9rem;
        }
        
        .training-badge {
            padding: 0.25rem 0.75rem;
            border-radius: 20px;
            font-size: 0.8rem;
            font-weight: 500;
        }
        
        .training-info {
            display: flex;
            gap: 1.5rem;
            margin-top: 0.5rem;
            flex-wrap: wrap;
        }
        
        .training-schedule, .training-duration {
            display: flex;
            align-items: center;
            gap: 0.5rem;
            color: var(--text-secondary);
            font-size: 0.9rem;
        }
        
        .training-table-container {
            overflow-x: auto;
            margin: 1.5rem 0;
        }
        
        .training-table {
            width: 100%;
            border-collapse: collapse;
        }
        
        .training-table th {
            background-color: var(--secondary-dark);
            padding: 1rem;
            text-align: left;
            font-weight: 600;
            border-bottom: 2px solid var(--border-color);
        }
        
        .training-table td {
            padding: 1rem;
            border-bottom: 1px solid var(--border-color);
        }
        
        .training-table tbody tr:hover {
            background-color: var(--secondary-dark);
        }
        
        .weight-input {
            width: 100%;
            padding: 0.5rem;
            background-color: var(--secondary-dark);
            border: 1px solid var(--border-color);
            border-radius: 4px;
            color: var(--text-color);
        }
        
        .exercise-checkbox {
            width: 20px;
            height: 20px;
            cursor: pointer;
        }
        
        .training-actions {
            display: flex;
            gap: 1rem;
            margin-top: 1.5rem;
            padding-top: 1.5rem;
            border-top: 1px solid var(--border-color);
        }
        
        .training-notes {
            margin-top: 1.5rem;
            padding-top: 1.5rem;
            border-top: 1px solid var(--border-color);
        }
        
        .training-notes h3 {
            margin-bottom: 1rem;
            display: flex;
            align-items: center;
            gap: 0.5rem;
        }
        
        .training-notes textarea {
            width: 100%;
            min-height: 100px;
            padding: 1rem;
            background-color: var(--secondary-dark);
            border: 1px solid var(--border-color);
            border-radius: 8px;
            color: var(--text-color);
            font-family: inherit;
            resize: vertical;
        }
        
        @media (max-width: 768px) {
            .training-options {
                grid-template-columns: 1fr;
            }
            
            .training-actions {
                flex-direction: column;
            }
        }
    `;
    document.head.appendChild(trainingStyles);
}