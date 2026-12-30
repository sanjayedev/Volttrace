import type { Database as GeneratedDatabase } from './database.generated';

// PostgreSQL introspection represents RPC parameters as non-null even when
// their implementation accepts NULL. Keep the generated schema and refine only those fields.
type Functions = GeneratedDatabase['public']['Functions'];
type NullableArguments<T extends { Args: object }, K extends keyof T['Args']> = Omit<T, 'Args'> & {
	Args: Omit<T['Args'], K> & { [P in K]: T['Args'][P] | null };
};

export type Database = Omit<GeneratedDatabase, 'public'> & {
	public: Omit<GeneratedDatabase['public'], 'Functions'> & {
		Functions: Omit<
			Functions,
			'register_complaint' | 'register_feedback' | 'staff_update_complaint'
		> & {
			register_complaint: NullableArguments<
				Functions['register_complaint'],
				'p_email' | 'p_payment_reason' | 'p_transaction_reference'
			>;
			register_feedback: NullableArguments<Functions['register_feedback'], 'p_station_id'>;
			staff_update_complaint: NullableArguments<
				Functions['staff_update_complaint'],
				'p_assigned_to' | 'p_incident_id'
			>;
		};
	};
};
