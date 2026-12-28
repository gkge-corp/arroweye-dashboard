import { OptionSelect } from "@/app/(dashboard)/chaser/_components/option-select";
import { CANOPY_ROLE_LABELS, CANOPY_ROLES, type CanopyRole } from "@/types/canopy";

const ROLE_OPTIONS = CANOPY_ROLES.map((role) => ({ value: role, label: CANOPY_ROLE_LABELS[role] }));

interface RoleSelectProps {
  label: string;
  value: CanopyRole;
  onChange: (role: CanopyRole) => void;
  disabled?: boolean;
}

export function RoleSelect({ label, value, onChange, disabled }: RoleSelectProps) {
  return (
    <OptionSelect
      aria-label={label}
      value={value}
      options={ROLE_OPTIONS}
      onChange={(role) => onChange(role as CanopyRole)}
      disabled={disabled}
    />
  );
}
