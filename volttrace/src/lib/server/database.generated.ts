export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
	// Allows to automatically instantiate createClient with right options
	// instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
	__InternalSupabase: {
		PostgrestVersion: '17.2';
	};
	public: {
		Tables: {
			api_rate_limits: {
				Row: {
					expires_at: string;
					rate_key: string;
					request_count: number;
				};
				ComputedFields: never;
				Insert: {
					expires_at: string;
					rate_key: string;
					request_count: number;
				};
				Update: {
					expires_at?: string;
					rate_key?: string;
					request_count?: number;
				};
				Relationships: [];
			};
			charging_stations: {
				Row: {
					created_at: string;
					id: string;
					is_active: boolean;
					locality: string;
					name: string;
				};
				ComputedFields: never;
				Insert: {
					created_at?: string;
					id?: string;
					is_active?: boolean;
					locality: string;
					name: string;
				};
				Update: {
					created_at?: string;
					id?: string;
					is_active?: boolean;
					locality?: string;
					name?: string;
				};
				Relationships: [];
			};
			complaint_audit_log: {
				Row: {
					actor_id: string | null;
					complaint_id: string;
					created_at: string;
					event_type: string;
					id: string;
					new_values: Json | null;
					old_values: Json | null;
				};
				ComputedFields: never;
				Insert: {
					actor_id?: string | null;
					complaint_id: string;
					created_at?: string;
					event_type: string;
					id?: string;
					new_values?: Json | null;
					old_values?: Json | null;
				};
				Update: {
					actor_id?: string | null;
					complaint_id?: string;
					created_at?: string;
					event_type?: string;
					id?: string;
					new_values?: Json | null;
					old_values?: Json | null;
				};
				Relationships: [
					{
						foreignKeyName: 'complaint_audit_log_actor_id_fkey';
						columns: ['actor_id'];
						isOneToOne: false;
						referencedRelation: 'staff_members';
						referencedColumns: ['id'];
					},
					{
						foreignKeyName: 'complaint_audit_log_complaint_id_fkey';
						columns: ['complaint_id'];
						isOneToOne: false;
						referencedRelation: 'complaints';
						referencedColumns: ['id'];
					}
				];
			};
			complaint_categories: {
				Row: {
					code: string | null;
					id: string;
					is_active: boolean;
					name: string;
				};
				ComputedFields: never;
				Insert: {
					code?: string | null;
					id?: string;
					is_active?: boolean;
					name: string;
				};
				Update: {
					code?: string | null;
					id?: string;
					is_active?: boolean;
					name?: string;
				};
				Relationships: [];
			};
			complaint_evidence: {
				Row: {
					byte_size: number;
					complaint_id: string;
					content_type: string;
					created_at: string;
					id: string;
					path: string;
				};
				ComputedFields: never;
				Insert: {
					byte_size: number;
					complaint_id: string;
					content_type: string;
					created_at?: string;
					id?: string;
					path: string;
				};
				Update: {
					byte_size?: number;
					complaint_id?: string;
					content_type?: string;
					created_at?: string;
					id?: string;
					path?: string;
				};
				Relationships: [
					{
						foreignKeyName: 'complaint_evidence_complaint_id_fkey';
						columns: ['complaint_id'];
						isOneToOne: false;
						referencedRelation: 'complaints';
						referencedColumns: ['id'];
					}
				];
			};
			complaints: {
				Row: {
					access_code_hash: string | null;
					assigned_to: string | null;
					category_id: string | null;
					contact_email: string | null;
					created_at: string;
					description: string;
					id: string;
					incident_id: string | null;
					priority: Database['public']['Enums']['complaint_priority'];
					reference: string | null;
					sla_due_at: string;
					station_id: string;
					status: string;
					subject: string;
					updated_at: string;
				};
				ComputedFields: never;
				Insert: {
					access_code_hash?: string | null;
					assigned_to?: string | null;
					category_id?: string | null;
					contact_email?: string | null;
					created_at?: string;
					description: string;
					id?: string;
					incident_id?: string | null;
					priority?: Database['public']['Enums']['complaint_priority'];
					reference?: string | null;
					sla_due_at?: string;
					station_id: string;
					status?: string;
					subject: string;
					updated_at?: string;
				};
				Update: {
					access_code_hash?: string | null;
					assigned_to?: string | null;
					category_id?: string | null;
					contact_email?: string | null;
					created_at?: string;
					description?: string;
					id?: string;
					incident_id?: string | null;
					priority?: Database['public']['Enums']['complaint_priority'];
					reference?: string | null;
					sla_due_at?: string;
					station_id?: string;
					status?: string;
					subject?: string;
					updated_at?: string;
				};
				Relationships: [
					{
						foreignKeyName: 'complaints_assigned_to_fkey';
						columns: ['assigned_to'];
						isOneToOne: false;
						referencedRelation: 'staff_members';
						referencedColumns: ['id'];
					},
					{
						foreignKeyName: 'complaints_category_id_fkey';
						columns: ['category_id'];
						isOneToOne: false;
						referencedRelation: 'complaint_categories';
						referencedColumns: ['id'];
					},
					{
						foreignKeyName: 'complaints_incident_id_fkey';
						columns: ['incident_id'];
						isOneToOne: false;
						referencedRelation: 'incidents';
						referencedColumns: ['id'];
					},
					{
						foreignKeyName: 'complaints_station_id_fkey';
						columns: ['station_id'];
						isOneToOne: false;
						referencedRelation: 'charging_stations';
						referencedColumns: ['id'];
					}
				];
			};
			customer_feedback: {
				Row: {
					created_at: string;
					id: string;
					message: string;
					rating: number;
					station_id: string | null;
				};
				ComputedFields: never;
				Insert: {
					created_at?: string;
					id?: string;
					message?: string;
					rating: number;
					station_id?: string | null;
				};
				Update: {
					created_at?: string;
					id?: string;
					message?: string;
					rating?: number;
					station_id?: string | null;
				};
				Relationships: [
					{
						foreignKeyName: 'customer_feedback_station_id_fkey';
						columns: ['station_id'];
						isOneToOne: false;
						referencedRelation: 'charging_stations';
						referencedColumns: ['id'];
					}
				];
			};
			departments: {
				Row: {
					created_at: string;
					id: string;
					is_active: boolean;
					name: string;
				};
				ComputedFields: never;
				Insert: {
					created_at?: string;
					id?: string;
					is_active?: boolean;
					name: string;
				};
				Update: {
					created_at?: string;
					id?: string;
					is_active?: boolean;
					name?: string;
				};
				Relationships: [];
			};
			incidents: {
				Row: {
					created_at: string;
					id: string;
					is_open: boolean;
					station_id: string;
					title: string;
				};
				ComputedFields: never;
				Insert: {
					created_at?: string;
					id?: string;
					is_open?: boolean;
					station_id: string;
					title: string;
				};
				Update: {
					created_at?: string;
					id?: string;
					is_open?: boolean;
					station_id?: string;
					title?: string;
				};
				Relationships: [
					{
						foreignKeyName: 'incidents_station_id_fkey';
						columns: ['station_id'];
						isOneToOne: false;
						referencedRelation: 'charging_stations';
						referencedColumns: ['id'];
					}
				];
			};
			payment_grievances: {
				Row: {
					complaint_id: string;
					created_at: string;
					processed_at: string | null;
					reason: string;
					status: string;
					transaction_reference: string | null;
				};
				ComputedFields: never;
				Insert: {
					complaint_id: string;
					created_at?: string;
					processed_at?: string | null;
					reason: string;
					status?: string;
					transaction_reference?: string | null;
				};
				Update: {
					complaint_id?: string;
					created_at?: string;
					processed_at?: string | null;
					reason?: string;
					status?: string;
					transaction_reference?: string | null;
				};
				Relationships: [
					{
						foreignKeyName: 'payment_grievances_complaint_id_fkey';
						columns: ['complaint_id'];
						isOneToOne: true;
						referencedRelation: 'complaints';
						referencedColumns: ['id'];
					}
				];
			};
			staff_members: {
				Row: {
					created_at: string;
					department_id: string | null;
					display_name: string;
					id: string;
					is_active: boolean;
					role: string;
				};
				ComputedFields: never;
				Insert: {
					created_at?: string;
					department_id?: string | null;
					display_name: string;
					id: string;
					is_active?: boolean;
					role: string;
				};
				Update: {
					created_at?: string;
					department_id?: string | null;
					display_name?: string;
					id?: string;
					is_active?: boolean;
					role?: string;
				};
				Relationships: [
					{
						foreignKeyName: 'staff_members_department_id_fkey';
						columns: ['department_id'];
						isOneToOne: false;
						referencedRelation: 'departments';
						referencedColumns: ['id'];
					}
				];
			};
			ticket_updates: {
				Row: {
					complaint_id: string;
					created_at: string;
					id: string;
					message: string;
					status: string;
				};
				ComputedFields: never;
				Insert: {
					complaint_id: string;
					created_at?: string;
					id?: string;
					message: string;
					status: string;
				};
				Update: {
					complaint_id?: string;
					created_at?: string;
					id?: string;
					message?: string;
					status?: string;
				};
				Relationships: [
					{
						foreignKeyName: 'ticket_updates_complaint_id_fkey';
						columns: ['complaint_id'];
						isOneToOne: false;
						referencedRelation: 'complaints';
						referencedColumns: ['id'];
					}
				];
			};
		};
		Views: {
			[_ in never]: never;
		};
		Functions: {
			consume_rate_limit: {
				Args: { p_key: string; p_limit: number; p_seconds: number };
				Returns: boolean;
			};
			customer_ticket_action: {
				Args: { p_access_hash: string; p_action: string; p_reference: string };
				Returns: string;
			};
			register_complaint: {
				Args: {
					p_access_hash: string;
					p_category: string;
					p_description: string;
					p_email: string;
					p_evidence: Json;
					p_id: string;
					p_payment_reason: string;
					p_reference: string;
					p_station_id: string;
					p_subject: string;
					p_transaction_reference: string;
				};
				Returns: string;
			};
			register_feedback: {
				Args: { p_message: string; p_rating: number; p_station_id: string };
				Returns: string;
			};
			staff_payment_update: {
				Args: { p_actor: string; p_complaint: string; p_status: string };
				Returns: string;
			};
			staff_update_complaint: {
				Args: {
					p_actor: string;
					p_assigned_to: string;
					p_complaint: string;
					p_expected_updated_at: string;
					p_incident_id: string;
					p_message: string;
					p_priority: Database['public']['Enums']['complaint_priority'];
					p_status: string;
				};
				Returns: string;
			};
			track_complaint: {
				Args: { p_access_hash: string; p_reference: string };
				Returns: Json;
			};
		};
		Enums: {
			complaint_priority: 'low' | 'medium' | 'high' | 'critical';
		};
		CompositeTypes: {
			[_ in never]: never;
		};
	};
};

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, 'public'>];

export type Tables<
	DefaultSchemaTableNameOrOptions extends
		| keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
		| { schema: keyof DatabaseWithoutInternals },
	TableName extends (DefaultSchemaTableNameOrOptions extends {
		schema: keyof DatabaseWithoutInternals;
	}
		? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
				DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])
		: never) = never
> = DefaultSchemaTableNameOrOptions extends {
	schema: keyof DatabaseWithoutInternals;
}
	? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
			DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])[TableName] extends {
			Row: infer R;
		}
		? R
		: never
	: DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
		? (DefaultSchema['Tables'] & DefaultSchema['Views'])[DefaultSchemaTableNameOrOptions] extends {
				Row: infer R;
			}
			? R
			: never
		: never;

export type TablesInsert<
	DefaultSchemaTableNameOrOptions extends
		keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
	TableName extends (DefaultSchemaTableNameOrOptions extends {
		schema: keyof DatabaseWithoutInternals;
	}
		? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
		: never) = never
> = DefaultSchemaTableNameOrOptions extends {
	schema: keyof DatabaseWithoutInternals;
}
	? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
			Insert: infer I;
		}
		? I
		: never
	: DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
		? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
				Insert: infer I;
			}
			? I
			: never
		: never;

export type TablesUpdate<
	DefaultSchemaTableNameOrOptions extends
		keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
	TableName extends (DefaultSchemaTableNameOrOptions extends {
		schema: keyof DatabaseWithoutInternals;
	}
		? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
		: never) = never
> = DefaultSchemaTableNameOrOptions extends {
	schema: keyof DatabaseWithoutInternals;
}
	? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
			Update: infer U;
		}
		? U
		: never
	: DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
		? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
				Update: infer U;
			}
			? U
			: never
		: never;

export type Enums<
	DefaultSchemaEnumNameOrOptions extends
		keyof DefaultSchema['Enums'] | { schema: keyof DatabaseWithoutInternals },
	EnumName extends (DefaultSchemaEnumNameOrOptions extends {
		schema: keyof DatabaseWithoutInternals;
	}
		? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums']
		: never) = never
> = DefaultSchemaEnumNameOrOptions extends {
	schema: keyof DatabaseWithoutInternals;
}
	? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums'][EnumName]
	: DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema['Enums']
		? DefaultSchema['Enums'][DefaultSchemaEnumNameOrOptions]
		: never;

export type CompositeTypes<
	PublicCompositeTypeNameOrOptions extends
		keyof DefaultSchema['CompositeTypes'] | { schema: keyof DatabaseWithoutInternals },
	CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
		schema: keyof DatabaseWithoutInternals;
	}
		? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes']
		: never) = never
> = PublicCompositeTypeNameOrOptions extends {
	schema: keyof DatabaseWithoutInternals;
}
	? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes'][CompositeTypeName]
	: PublicCompositeTypeNameOrOptions extends keyof DefaultSchema['CompositeTypes']
		? DefaultSchema['CompositeTypes'][PublicCompositeTypeNameOrOptions]
		: never;

export const Constants = {
	public: {
		Enums: {
			complaint_priority: ['low', 'medium', 'high', 'critical']
		}
	}
} as const;
