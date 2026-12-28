function calcAttendance(attended, total, thresholdPct) {
    const totalClasses = Math.max(0, Number(total) || 0);
    const present = Math.min(
        totalClasses,
        Math.max(0, Number(attended) || 0)
    );

    const target = Math.min(
        100,
        Math.max(1, Number(thresholdPct) || 75)
    );

    if (totalClasses === 0) {
        return {
            attended: 0,
            total: 0,
            target,
            pct: 100,
            status: "safe",
            margin: 0,
            message: "No classes recorded yet",
            shortLabel: "No data"
        };
    }

    const pct = (present / totalClasses) * 100;
    const ratio = target / 100;

    const result = {
        attended: present,
        total: totalClasses,
        target,
        pct
    };

    const epsilon = 1e-9;

    if (pct >= target - epsilon) {
        const extra = (present - ratio * totalClasses) / ratio;

        const canMiss = Math.max(
            0,
            Math.floor(extra + epsilon)
        );

        const nearLimit = canMiss === 0 || pct - target < 5;
        const word = canMiss === 1 ? "class" : "classes";

        return {
            ...result,
            status: nearLimit ? "warning" : "safe",
            margin: canMiss,

            message: canMiss > 0
                ? `You can miss ${canMiss} more ${word} while maintaining ${target}%.`
                : `On target! Don't miss the next class to stay at or above ${target}%.`,

            shortLabel: canMiss > 0
                ? `Can miss ${canMiss}`
                : "On edge (0 bunks)"
        };
    }

    if (target === 100) {
        return {
            ...result,
            status: "danger",
            margin: -Infinity,
            message: "Cannot reach 100% once a class is missed.",
            shortLabel: "100% unreachable"
        };
    }

    const shortfall = ratio * totalClasses - present;

    const needed = Math.max(
        1,
        Math.ceil(shortfall / (1 - ratio) - epsilon)
    );

    const word = needed === 1 ? "class" : "classes";

    return {
        ...result,
        status: "danger",
        margin: -needed,
        message: `Attend next ${needed} consecutive ${word} to reach ${target}%.`,
        shortLabel: `Attend next ${needed}`
    };
}

function getOverallAttendance() {
    let attended = 0;
    let total = 0;

    for (const subject of state.subjects) {
        const classes = Math.max(0, Number(subject.total) || 0);

        const present = Math.min(
            classes,
            Math.max(0, Number(subject.attended) || 0)
        );

        total += classes;
        attended += present;
    }

    return calcAttendance(
        attended,
        total,
        state.profile.defaultThreshold || 75
    );
}
